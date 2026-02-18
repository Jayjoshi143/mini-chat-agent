import OpenAI from "openai";
import { AgentState, AgentStep, ToolName } from "../types";
import { planGoal } from "./planner";
import { getToolByName } from "../tools/registry";
import { logger } from "../utils/logger";

const MAX_ITERATIONS = 20;

const buildSynthesisPrompt = (state: AgentState): string =>
  `
You are a helpful assistant summarizing the results of a completed agentic task.

Original goal: "${state.goal}"

Steps executed and their results:
${state.steps
  .map(
    (s, i) =>
      `Step ${i + 1}: ${s.description}\n` +
      (s.result
        ? `  Result: ${s.result.success ? s.result.output : `ERROR: ${s.result.error}`}`
        : "  Result: (skipped)")
  )
  .join("\n\n")}

Produce a clear, concise final answer or summary that directly addresses the original goal.
`.trim();

const executeStep = async (step: AgentStep): Promise<AgentStep> => {
  if (!step.toolName || !step.toolInput) {
    logger.step(step.id, `${step.description} (reasoning only — no tool)`);
    return { ...step, result: { success: true, output: step.reasoning } };
  }

  logger.step(step.id, step.description);
  logger.tool(
    step.toolName,
    `Calling with input: ${JSON.stringify(step.toolInput)}`
  );

  const tool = getToolByName(step.toolName as ToolName);
  if (!tool) {
    const error = `Tool "${step.toolName}" not found in registry.`;
    logger.error(error);
    return { ...step, result: { success: false, output: "", error } };
  }

  const result = await tool.execute(step.toolInput);
  logger.result(
    result.success ? result.output : (result.error ?? "Unknown error")
  );
  return { ...step, result };
};

const synthesizeFinalOutput = async (
  client: OpenAI,
  state: AgentState
): Promise<string> => {
  const completion = await client.chat.completions.create({
    model: process.env["OPENAI_MODEL"] ?? "gpt-4o-mini",
    messages: [{ role: "user", content: buildSynthesisPrompt(state) }],
    temperature: 0.4
  });
  return completion.choices[0]?.message?.content?.trim() ?? "Task complete.";
};

const initState = (goal: string): AgentState => ({
  goal,
  steps: [],
  intermediateResults: [],
  finalOutput: null,
  isComplete: false,
  iterationCount: 0
});

/**
 * TaskRunner: the core agent loop.
 *
 * Architecture choice: "Plan-then-Execute" (also known as ReAct-lite).
 *
 * 1. PLAN   — The LLM receives the goal and emits a structured step list.
 * 2. EXECUTE — Each step is run in sequence; tool calls are dispatched via the MCP registry.
 * 3. STORE  — Results are accumulated in AgentState.
 * 4. SYNTHESIZE — The LLM reads all results and produces a final, coherent output.
 *
 * Why this architecture?
 * - Separation of concerns: planning logic is isolated from execution logic.
 * - Determinism: the plan is fixed upfront, making the loop predictable and easy to debug.
 * - Extensibility: new tools are registered once and automatically exposed to the planner.
 * - Simplicity: avoids the complexity of full ReAct (Reason + Act) loops with dynamic re-planning,
 *   while still being powerful enough for multi-step tasks.
 */
export const runTask = async (
  client: OpenAI,
  goal: string
): Promise<AgentState> => {
  logger.goal(goal);
  logger.thinking();

  const state = initState(goal);

  // ── Phase 1: Plan ──────────────────────────────────────────────────────────
  const plan = await planGoal(client, goal);
  logger.plan(plan.reasoning);
  logger.separator();

  state.steps = plan.steps.map((s, i) => ({
    id: i + 1,
    description: s.description,
    toolName: s.toolName,
    toolInput: s.toolInput,
    result: null,
    reasoning: s.description
  }));

  // ── Phase 2: Execute ───────────────────────────────────────────────────────
  for (let i = 0; i < state.steps.length; i++) {
    if (state.iterationCount >= MAX_ITERATIONS) {
      logger.error(`Reached max iterations (${MAX_ITERATIONS}). Stopping.`);
      break;
    }

    const updatedStep = await executeStep(state.steps[i]!);
    state.steps[i] = updatedStep;

    if (updatedStep.result?.success && updatedStep.result.output) {
      state.intermediateResults.push(updatedStep.result.output);
    }

    state.iterationCount++;
  }

  // ── Phase 3: Synthesize ────────────────────────────────────────────────────
  logger.separator();
  logger.info("Synthesizing final output from step results...");

  state.finalOutput = await synthesizeFinalOutput(client, state);
  state.isComplete = true;

  logger.finalOutput(state.finalOutput);
  return state;
};
