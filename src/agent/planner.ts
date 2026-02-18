import OpenAI from "openai";
import { PlannerResponse, PlannedStep, ToolName } from "../types";
import { getToolDescriptions } from "../tools/registry";

const buildPlannerSystemPrompt = (): string =>
  `
You are a precise task planner for an agentic system. 
Given a high-level goal, you break it down into a minimal, ordered list of actionable steps.

Available MCP tools:
${getToolDescriptions()}

Rules:
1. Only use the exact tool names listed above (or null if no tool is needed).
2. Keep steps minimal and focused — avoid redundancy.
3. Each step must have a clear description.
4. If a step requires a tool, provide well-formed toolInput matching the tool's parameters.
5. Steps that are purely reasoning (no tool needed) should have toolName: null and toolInput: null.
6. Respond ONLY with valid JSON — no markdown, no explanation outside the JSON.

Response format:
{
  "reasoning": "Why you chose this plan",
  "steps": [
    {
      "description": "What this step does",
      "toolName": "tool_name_or_null",
      "toolInput": { "param": "value" } 
    }
  ]
}
`.trim();

const parsePlannerResponse = (raw: string): PlannerResponse => {
  try {
    // Strip possible markdown code fences
    const cleaned = raw.replace(/```json|```/g, "").trim();
    return JSON.parse(cleaned) as PlannerResponse;
  } catch {
    throw new Error(`Planner returned invalid JSON:\n${raw}`);
  }
};

const validateStep = (step: PlannedStep): PlannedStep => ({
  description: String(step.description ?? ""),
  toolName: (step.toolName as ToolName) ?? null,
  toolInput: step.toolInput ?? null
});

export const planGoal = async (
  client: OpenAI,
  goal: string
): Promise<PlannerResponse> => {
  const completion = await client.chat.completions.create({
    model: process.env["OPENAI_MODEL"] ?? "gpt-4o-mini",
    messages: [
      { role: "system", content: buildPlannerSystemPrompt() },
      { role: "user", content: `Goal: ${goal}` }
    ],
    temperature: 0.2,
    response_format: { type: "json_object" }
  });

  const raw = completion.choices[0]?.message?.content ?? "";
  const parsed = parsePlannerResponse(raw);

  return {
    reasoning: parsed.reasoning ?? "",
    steps: (parsed.steps ?? []).map(validateStep)
  };
};
