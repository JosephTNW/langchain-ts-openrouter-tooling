import "dotenv/config";
import { ChatOpenAI } from "@langchain/openai";
import { createAgent, HumanMessage } from "langchain";
import { tools } from "./tools.js";

const llm = new ChatOpenAI({
  model: "openrouter/sherlock-dash-alpha",
  temperature: 0,
  configuration: {
    baseURL: "https://openrouter.ai/api/v1",
  },
  apiKey: process.env.OPENROUTER_API_KEY,
});

const systemPrompt =
  "You are a helpful AI agent. " +
  "You have access to tools. " +
  "Use them when they will improve your answer. " +
  "If a tool is not needed, answer directly.";

async function main() {
  const agent = createAgent({
    model: llm,
    tools: [...tools],
    systemPrompt,
  });

  const userInput =
    process.argv.slice(2).join(" ") ||
    "What time is it right now, and what is 25 * 4?";

  console.log("User:", userInput);
  const result = await agent.invoke({
    messages: [new HumanMessage(userInput)],
  });

  // Extract the last message from the agent
  const lastMessage = result.messages[result.messages.length - 1];
  console.log("\nAgent answer:\n", lastMessage.content);
}

try {
  await main();
} catch (err) {
  console.error("Error running agent:", err);
  process.exit(1);
}
