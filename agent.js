// agent.js
import "dotenv/config.js";
import { ChatOpenAI } from "@langchain/openai";
import { DynamicTool } from "@langchain/core/tools";
import { AgentExecutor, createToolCallingAgent } from "langchain/agents";
import { ChatPromptTemplate } from "@langchain/core/prompts";

// --- MODIFIED: Configure LLM for OpenRouter ---
// Based on your reference, we are updating the model and adding headers.

// Set up default site URL and name (use .env variables or fallbacks)
const SITE_URL = process.env.YOUR_SITE_URL || "http://localhost:3000";
const SITE_NAME = process.env.YOUR_SITE_NAME || "My LangChain Agent";

const llm = new ChatOpenAI({
  // 1. Set the model to the specific free model from your reference
  model: "deepseek/deepseek-chat-v3.1:free",
  
  temperature: 0,
  
  // 2. Set the baseURL to OpenRouter's API endpoint
  baseURL: "https://openrouter.ai/api/v1",
  
  // 3. Use the OpenRouter API key from your .env file
  apiKey: process.env.OPENROUTER_API_KEY,
  
  // 4. Add the default headers from your reference
  defaultHeaders: {
    "HTTP-Referer": SITE_URL,
    "X-Title": SITE_NAME,
  },
});
// --- END OF MODIFICATION ---


// --- Tools (Unchanged) ---

// 1. Current time tool (uses server time)
const timeTool = new DynamicTool({
  name: "get_current_time",
  description:
    "Get the current local date and time on the server, formatted as YYYY-MM-DD HH:mm:ss.",
  func: async () => {
    const now = new Date();
    const pad = (n) => n.toString().padStart(2, "0");
    const formatted = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(
      now.getSeconds()
    )}`;
    return formatted;
  },
});

// 2. Simple math calculator (very basic)
const calculatorTool = new DynamicTool({
  name: "calculator",
  description:
    "Evaluate a simple JavaScript arithmetic expression, e.g. '2 + 2 * 3'. Use for numeric calculations only.",
  func: async (expression) => {
    try {
      // Very basic, not sandboxed – only for trusted usage.
      // For production, use a real math parser like 'mathjs'.
      // eslint-disable-next-line no-eval
      const result = eval(expression);
      if (typeof result === "number" && Number.isFinite(result)) {
        return result.toString();
      } else {
        return "Expression did not evaluate to a finite number.";
      }
    } catch (err) {
      return `Error evaluating expression: ${err.message}`;
    }
  },
});

// 3. Echo tool (debug / demonstration)
const echoTool = new DynamicTool({
  name: "echo",
  description:
    "Echo back the input text. Useful for confirming exact user wording or debugging.",
  func: async (text) => {
    return `Echo: ${text}`;
  },
});

const tools = [timeTool, calculatorTool, echoTool];

// --- Prompt & Agent (Unchanged) ---

const prompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    "You are a helpful AI agent. " +
      "You have access to tools. " +
      "Use them when they will improve your answer. " +
      "If a tool is not needed, answer directly.",
  ],
  ["human", "{input}"],
  ["placeholder", "{agent_scratchpad}"],
]);

const agent = await createToolCallingAgent({
  llm,
  tools,
  prompt,
});

const executor = new AgentExecutor({
  agent,
  tools,
});

// Simple CLI runner (Unchanged):
async function main() {
  const userInput =
    process.argv.slice(2).join(" ") ||
    "What time is it right now, and what is 25 * 4?";

  console.log("User:", userInput);
  const result = await executor.invoke({ input: userInput });
  console.log("\nAgent answer:\n", result.output);
}

main().catch((err) => {
  console.error("Error running agent:", err);
  process.exit(1);
});