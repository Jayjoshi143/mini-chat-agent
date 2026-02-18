import { mathTool } from "../src/tools/mathTool";
import { textTool } from "../src/tools/textTool";
import { fileReadTool, fileWriteTool } from "../src/tools/fileSystemTool";
import {
  getToolByName,
  getAllTools,
  getToolDescriptions
} from "../src/tools/registry";

// ─── Math Tool Tests ───────────────────────────────────────────────────────────

describe("mathTool", () => {
  it("evaluates a simple addition", async () => {
    const result = await mathTool.execute({ expression: "2 + 3" });
    expect(result.success).toBe(true);
    expect(result.output).toContain("5");
  });

  it("evaluates exponentiation using ^", async () => {
    const result = await mathTool.execute({ expression: "2^10" });
    expect(result.success).toBe(true);
    expect(result.output).toContain("1024");
  });

  it("evaluates a complex expression with parentheses", async () => {
    const result = await mathTool.execute({ expression: "(10 + 5) * 2" });
    expect(result.success).toBe(true);
    expect(result.output).toContain("30");
  });

  it("returns an error for missing expression", async () => {
    const result = await mathTool.execute({});
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/missing/i);
  });

  it("returns an error for invalid characters", async () => {
    const result = await mathTool.execute({ expression: 'alert("xss")' });
    expect(result.success).toBe(false);
    expect(result.error).toBeDefined();
  });
});

// ─── Text Tool Tests ───────────────────────────────────────────────────────────

describe("textTool", () => {
  it("transforms text to uppercase", async () => {
    const result = await textTool.execute({
      text: "hello world",
      mode: "uppercase"
    });
    expect(result.success).toBe(true);
    expect(result.output).toBe("HELLO WORLD");
  });

  it("transforms text to lowercase", async () => {
    const result = await textTool.execute({ text: "HELLO", mode: "lowercase" });
    expect(result.success).toBe(true);
    expect(result.output).toBe("hello");
  });

  it("converts to title case", async () => {
    const result = await textTool.execute({
      text: "hello world",
      mode: "title_case"
    });
    expect(result.success).toBe(true);
    expect(result.output).toBe("Hello World");
  });

  it("reverses text", async () => {
    const result = await textTool.execute({ text: "abc", mode: "reverse" });
    expect(result.success).toBe(true);
    expect(result.output).toBe("cba");
  });

  it("counts words", async () => {
    const result = await textTool.execute({
      text: "one two three",
      mode: "word_count"
    });
    expect(result.success).toBe(true);
    expect(result.output).toContain("3");
  });

  it("counts characters", async () => {
    const result = await textTool.execute({
      text: "hello",
      mode: "char_count"
    });
    expect(result.success).toBe(true);
    expect(result.output).toContain("5");
  });

  it("returns error for missing text", async () => {
    const result = await textTool.execute({ mode: "uppercase" });
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/missing/i);
  });

  it("returns error for missing mode", async () => {
    const result = await textTool.execute({ text: "hello" });
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/missing/i);
  });
});

// ─── File System Tool Tests ────────────────────────────────────────────────────

describe("fileWriteTool and fileReadTool", () => {
  const testFilename = `test_${Date.now()}.txt`;
  const testContent = "Hello from the test suite!";

  it("writes a file successfully", async () => {
    const result = await fileWriteTool.execute({
      filename: testFilename,
      content: testContent
    });
    expect(result.success).toBe(true);
    expect(result.output).toContain("written successfully");
  });

  it("reads a file that was just written", async () => {
    const result = await fileReadTool.execute({ filename: testFilename });
    expect(result.success).toBe(true);
    expect(result.output).toBe(testContent);
  });

  it("returns an error when reading a non-existent file", async () => {
    const result = await fileReadTool.execute({
      filename: "does_not_exist_xyz.txt"
    });
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/not found/i);
  });

  it("returns an error for missing filename on write", async () => {
    const result = await fileWriteTool.execute({ content: "some content" });
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/missing/i);
  });
});

// ─── Tool Registry Tests ───────────────────────────────────────────────────────

describe("tool registry", () => {
  it("returns a tool by name", () => {
    const tool = getToolByName("math_calculate");
    expect(tool).toBeDefined();
    expect(tool?.name).toBe("math_calculate");
  });

  it("returns undefined for unknown tool", () => {
    // @ts-expect-error: testing unknown tool name
    const tool = getToolByName("non_existent_tool");
    expect(tool).toBeUndefined();
  });

  it("returns all 4 registered tools", () => {
    const tools = getAllTools();
    expect(tools).toHaveLength(4);
  });

  it("generates non-empty tool descriptions", () => {
    const descriptions = getToolDescriptions();
    expect(descriptions.length).toBeGreaterThan(50);
    expect(descriptions).toContain("file_read");
    expect(descriptions).toContain("math_calculate");
  });
});
