// ─── Tool Types ────────────────────────────────────────────────────────────────

export type ToolName =
  | "file_read"
  | "file_write"
  | "math_calculate"
  | "text_transform";

export interface ToolInput {
  [key: string]: string | number | boolean;
}

export interface ToolResult {
  success: boolean;
  output: string;
  error?: string;
}

export interface MCPTool {
  name: ToolName;
  description: string;
  parameters: ToolParameter[];
  execute: (input: ToolInput) => Promise<ToolResult>;
}

export interface ToolParameter {
  name: string;
  type: "string" | "number" | "boolean";
  description: string;
  required: boolean;
}

// ─── Agent / Planner Types ─────────────────────────────────────────────────────

export interface AgentStep {
  id: number;
  description: string;
  toolName: ToolName | null;
  toolInput: ToolInput | null;
  result: ToolResult | null;
  reasoning: string;
}

export interface AgentState {
  goal: string;
  steps: AgentStep[];
  intermediateResults: string[];
  finalOutput: string | null;
  isComplete: boolean;
  iterationCount: number;
}

// ─── LLM Types ─────────────────────────────────────────────────────────────────

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface PlannerResponse {
  steps: PlannedStep[];
  reasoning: string;
}

export interface PlannedStep {
  description: string;
  toolName: ToolName | null;
  toolInput: ToolInput | null;
}

export interface NextActionResponse {
  isComplete: boolean;
  nextStepIndex: number | null;
  reasoning: string;
  finalOutput?: string;
}
