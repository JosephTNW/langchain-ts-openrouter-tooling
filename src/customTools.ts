import { DynamicTool } from "@langchain/core/tools";

/**
 * Execute code tool
 */
const codeTool = new DynamicTool({
  name: "execute_code",
  description:
    "Execute a JavaScript code snippet and return the result. Input should be valid JavaScript code as a string.",
  func: async (code: string): Promise<string> => {
    try {
      // Execute the code snippet
      // eslint-disable-next-line no-eval
      const result = eval(code);
      return `Code executed successfully. Result: ${result}`;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return `Error executing code: ${message}`;
    }
  },
});

/**
 * File reader tool
 */
const fileReaderTool = new DynamicTool({
  name: "read_file",
  description:
    "Read the contents of a file by filename. Input should be the filename as a string.",
  func: async (filename: string): Promise<string> => {
    // Simulated file reading - replace with actual fs operations if needed
    return `Reading file: ${filename}. File content would appear here.`;
  },
});

/**
 * Random number generator tool
 */
const randomNumberTool = new DynamicTool({
  name: "generate_random_number",
  description:
    "Generate a random number within a specified range. Input should be a range like '0-100' or '1-10'.",
  func: async (range: string): Promise<string> => {
    // Parse range like "0-100" or use default
    const parts = range.split("-").map((s) => Number.parseInt(s.trim()));
    const min = parts[0] || 0;
    const max = parts[1] || 100;
    const randomNum = Math.floor(Math.random() * (max - min + 1)) + min;
    return `Random number between ${min} and ${max}: ${randomNum}`;
  },
});

/**
 * String manipulator tool
 */
const stringManipulatorTool = new DynamicTool({
  name: "manipulate_string",
  description:
    "Manipulate strings with operations like uppercase, lowercase, reverse, or length. Input format: 'operation:text' (e.g., 'uppercase:hello world')",
  func: async (input: string): Promise<string> => {
    // Parse input like "uppercase:hello" or "reverse:world"
    const [operation, ...textParts] = input.split(":");
    const text = textParts.join(":");

    if (!text) {
      return "Invalid input format. Use 'operation:text' (e.g., 'uppercase:hello')";
    }

    switch (operation.toLowerCase()) {
      case "uppercase":
        return text.toUpperCase();
      case "lowercase":
        return text.toLowerCase();
      case "reverse":
        return text.split("").reverse().join("");
      case "length":
        return `Length: ${text.length}`;
      default:
        return `Unknown operation: ${operation}. Available: uppercase, lowercase, reverse, length`;
    }
  },
});

/**
 * JSON formatter tool
 */
const jsonFormatterTool = new DynamicTool({
  name: "format_json",
  description:
    "Format a JSON string with proper indentation for readability. Input should be a valid JSON string.",
  func: async (jsonString: string): Promise<string> => {
    try {
      const parsed = JSON.parse(jsonString);
      return JSON.stringify(parsed, null, 2);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return `Error parsing JSON: ${message}`;
    }
  },
});

export const customTools = [
  codeTool,
  fileReaderTool,
  randomNumberTool,
  stringManipulatorTool,
  jsonFormatterTool,
];
