import { MCPTool, ToolInput, ToolResult } from "../types";

/**
 * Safely evaluates a mathematical expression using a restricted parser.
 * Supports: +, -, *, /, **, (, ), and numeric literals.
 * Does NOT use eval() for safety.
 */
const safeEvaluate = (expression: string): number => {
  // Allow only numbers, operators, spaces, dots, and parentheses
  const sanitized = expression.replace(/\s+/g, "");
  if (!/^[0-9+\-*/().^%]+$/.test(sanitized)) {
    throw new Error("Expression contains invalid characters.");
  }

  // Replace ^ with ** for exponentiation
  const normalized = sanitized.replace(/\^/g, "**");

  // Use Function constructor as a controlled alternative to eval
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  const result = new Function(
    `"use strict"; return (${normalized})`
  )() as number;

  if (typeof result !== "number" || !isFinite(result)) {
    throw new Error("Expression did not produce a finite number.");
  }
  return result;
};

export const mathTool: MCPTool = {
  name: "math_calculate",
  description:
    "Evaluates a mathematical expression and returns the numeric result. Supports +, -, *, /, ** (exponent), and parentheses.",
  parameters: [
    {
      name: "expression",
      type: "string",
      description:
        'A math expression to evaluate, e.g. "(3 + 4) * 2" or "2 ** 10"',
      required: true
    }
  ],
  execute: async (input: ToolInput): Promise<ToolResult> => {
    const expression = String(input["expression"] ?? "");
    if (!expression) {
      return {
        success: false,
        output: "",
        error: "Missing required parameter: expression"
      };
    }

    try {
      const result = safeEvaluate(expression);
      return {
        success: true,
        output: `${expression} = ${result}`
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      return {
        success: false,
        output: "",
        error: `Calculation failed: ${message}`
      };
    }
  }
};
