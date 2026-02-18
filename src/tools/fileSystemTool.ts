import fs from 'fs';
import path from 'path';
import { MCPTool, ToolInput, ToolResult } from '../types';

const WORKSPACE_DIR = path.resolve(process.cwd(), 'workspace');

const ensureWorkspaceExists = (): void => {
  if (!fs.existsSync(WORKSPACE_DIR)) {
    fs.mkdirSync(WORKSPACE_DIR, { recursive: true });
  }
};

const readFile = async (filename: string): Promise<ToolResult> => {
  ensureWorkspaceExists();
  const filePath = path.join(WORKSPACE_DIR, filename);

  try {
    if (!fs.existsSync(filePath)) {
      return {
        success: false,
        output: '',
        error: `File "${filename}" not found in workspace.`,
      };
    }
    const content = fs.readFileSync(filePath, 'utf-8');
    return { success: true, output: content };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return {
      success: false,
      output: '',
      error: `Failed to read file: ${message}`,
    };
  }
};

const writeFile = async (filename: string, content: string): Promise<ToolResult> => {
  ensureWorkspaceExists();
  const filePath = path.join(WORKSPACE_DIR, filename);

  try {
    fs.writeFileSync(filePath, content, 'utf-8');
    return {
      success: true,
      output: `File "${filename}" written successfully to workspace.`,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return {
      success: false,
      output: '',
      error: `Failed to write file: ${message}`,
    };
  }
};

export const fileReadTool: MCPTool = {
  name: 'file_read',
  description: 'Reads the content of a file from the local workspace directory.',
  parameters: [
    {
      name: 'filename',
      type: 'string',
      description: 'The name of the file to read (e.g., "notes.txt")',
      required: true,
    },
  ],
  execute: async (input: ToolInput): Promise<ToolResult> => {
    const filename = String(input['filename'] ?? '');
    if (!filename) {
      return {
        success: false,
        output: '',
        error: 'Missing required parameter: filename',
      };
    }
    return readFile(filename);
  },
};

export const fileWriteTool: MCPTool = {
  name: 'file_write',
  description: 'Writes content to a file in the local workspace directory.',
  parameters: [
    {
      name: 'filename',
      type: 'string',
      description: 'The name of the file to write (e.g., "summary.txt")',
      required: true,
    },
    {
      name: 'content',
      type: 'string',
      description: 'The text content to write into the file',
      required: true,
    },
  ],
  execute: async (input: ToolInput): Promise<ToolResult> => {
    const filename = String(input['filename'] ?? '');
    const content = String(input['content'] ?? '');
    if (!filename) {
      return {
        success: false,
        output: '',
        error: 'Missing required parameter: filename',
      };
    }
    return writeFile(filename, content);
  },
};
