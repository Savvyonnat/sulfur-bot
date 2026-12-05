// Test the Sulfuric AI brain without starting the Discord bot.
// Run: node ai-brain/test.js
//
// By default it uses the brain's own LLM config (BRAIN_AI_* env vars, default
// a local llama.cpp on http://127.0.0.1:8080/v1). If that endpoint is not
// reachable, set BRAIN_AI_BASE_URL / BRAIN_AI_API_KEY / BRAIN_AI_MODEL to a
// cloud endpoint, or override with the free Pollinations endpoint for a quick
// smoke test:
//   BRAIN_AI_BASE_URL=https://text.pollinations.ai/openai \
//   BRAIN_AI_MODEL=openai node ai-brain/test.js

const brain = require("./index");

async function main() {
  console.log("AI brain loaded");
  console.log("  configured:", brain.isConfigured());
  console.log("  provider:", brain.providerName());
  console.log("  model:", brain.AI_MODEL);
  console.log("  base url:", brain.AI_BASE_URL);

  if (!brain.isConfigured()) {
    console.log("AI not configured — set BRAIN_AI_BASE_URL or BRAIN_AI_API_KEY.");
    return;
  }

  const history = [
    { role: "user", content: "Hello, who are you?" },
    { role: "assistant", content: "Hello! I am Sulfuric, a friendly Discord bot >w<" },
    { role: "user", content: "Say that in one sentence." },
  ];
  const memories = ["Likes metal music", "Learning Japanese"];

  try {
    console.log("\nAsking AI...");
    const reply = await brain.ask("Why do you like rocks?", history, memories);
    console.log("\nReply:\n" + reply);
    console.log("\nOK — AI brain works.");
  } catch (e) {
    console.error("\nFailed:", e.message);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error("Unexpected error:", e);
  process.exit(1);
});