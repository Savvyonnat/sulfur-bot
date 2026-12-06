// Shared AI client for the bot.
// The dedicated brain in ai-brain/ is the primary path. The old core ai.js is
// kept as a fallback so /ai and @mention replies still work if the brain
// endpoint is unreachable, rate-limited, or misconfigured.

const brain = require("../ai-brain");
const { buildSystemPrompt } = require("../ai-brain/persona");
const { askAI: askCore } = require("../ai");

async function askWithFallback(prompt, history = []) {
  try {
    return await brain.ask(prompt, history);
  } catch (e) {
    console.error("AI brain failed, falling back to core AI:", e.message);
    return askCore(prompt, history, buildSystemPrompt(""));
  }
}

module.exports = { askWithFallback };