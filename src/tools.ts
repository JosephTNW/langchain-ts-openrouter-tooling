import { DynamicTool } from "@langchain/core/tools";

/**
 * Current time tool
 */
const timeTool = new DynamicTool({
  name: "get_current_time",
  description:
    "Get the current local date and time on the server, formatted as YYYY-MM-DD HH:mm:ss.",
  func: async (): Promise<string> => {
    console.log("get_current_time tool invoked");
    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, "0");
    const formatted = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(
      now.getSeconds()
    )}`;
    return formatted;
  },
});

/**
 * Simple math calculator tool
 */
const calculatorTool = new DynamicTool({
  name: "calculator",
  description:
    "Evaluate a simple JavaScript arithmetic expression, e.g. '2 + 2 * 3'. Use for numeric calculations only.",
  func: async (expression: string): Promise<string> => {
    try {
      console.log("calculator tool invoked");
      // Very basic, not sandboxed – only for trusted usage.
      // For production, use a real math parser like 'mathjs'.
      // eslint-disable-next-line no-eval
      const result = eval(expression) as unknown;
      if (typeof result === "number" && Number.isFinite(result)) {
        return result.toString();
      }
      return "Expression did not evaluate to a finite number.";
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return `Error evaluating expression: ${message}`;
    }
  },
});

/**
 * Echo tool (debug / demonstration)
 */
const echoTool = new DynamicTool({
  name: "echo",
  description:
    "Echo back the input text. Useful for confirming exact user wording or debugging.",
  func: async (text: string): Promise<string> => {
    return `Echo: ${text}`;
  },
});

export const tools = [timeTool, calculatorTool, echoTool];
