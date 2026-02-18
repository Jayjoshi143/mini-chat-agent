import { MCPTool, ToolName } from "../types";
import { fileReadTool, fileWriteTool } from "./fileSystemTool";
import { mathTool } from "./mathTool";
import { textTool } from "./textTool";

const tools: Map<ToolName, MCPTool> = new Map([
  ["file_read", fileReadTool],
  ["file_write", fileWriteTool],
  ["math_calculate", mathTool],
  ["text_transform", textTool]
]);

export const getToolByName = (name: ToolName): MCPTool | undefined =>
  tools.get(name);

export const getAllTools = (): MCPTool[] => Array.from(tools.values());

export const getToolDescriptions = (): string =>
  getAllTools()
    .map((tool) => {
      const params = tool.parameters
        .map(
          (p) =>
            `    - ${p.name} (${p.type}, ${p.required ? "required" : "optional"}): ${p.description}`
        )
        .join("\n");
      return `• ${tool.name}: ${tool.description}\n  Parameters:\n${params}`;
    })
    .join("\n\n");
