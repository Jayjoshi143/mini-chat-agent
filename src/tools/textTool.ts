import { MCPTool, ToolInput, ToolResult } from "../types";

type TransformMode =
  | "uppercase"
  | "lowercase"
  | "title_case"
  | "reverse"
  | "word_count"
  | "char_count";

const toTitleCase = (text: string): string =>
  text.replace(
    /\w\S*/g,
    (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
  );

const applyTransform = (text: string, mode: TransformMode): string => {
  switch (mode) {
    case "uppercase":
      return text.toUpperCase();
    case "lowercase":
      return text.toLowerCase();
    case "title_case":
      return toTitleCase(text);
    case "reverse":
      return text.split("").reverse().join("");
    case "word_count":
      return `Word count: ${text.trim().split(/\s+/).filter(Boolean).length}`;
    case "char_count":
      return `Character count: ${text.length}`;
    default:
      throw new Error(`Unknown transform mode: ${mode as string}`);
  }
};

export const textTool: MCPTool = {
  name: "text_transform",
  description:
    "Transforms text using a specified mode: uppercase, lowercase, title_case, reverse, word_count, char_count.",
  parameters: [
    {
      name: "text",
      type: "string",
      description: "The text to transform",
      required: true
    },
    {
      name: "mode",
      type: "string",
      description:
        'Transformation mode: "uppercase" | "lowercase" | "title_case" | "reverse" | "word_count" | "char_count"',
      required: true
    }
  ],
  execute: async (input: ToolInput): Promise<ToolResult> => {
    const text = String(input["text"] ?? "");
    const mode = String(input["mode"] ?? "") as TransformMode;

    if (!text) {
      return {
        success: false,
        output: "",
        error: "Missing required parameter: text"
      };
    }
    if (!mode) {
      return {
        success: false,
        output: "",
        error: "Missing required parameter: mode"
      };
    }

    try {
      const result = applyTransform(text, mode);
      return { success: true, output: result };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      return { success: false, output: "", error: message };
    }
  }
};
