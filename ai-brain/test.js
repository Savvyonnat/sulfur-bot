// Test the Sulfuric AI brain without starting the Discord bot.
// Run: node ai-brain/test.js

const brain = require("./index");

async function main() {
  console.log("AI brain loaded");
  console.log("  configured:", brain.isConfigured());
  console.log("  provider:", brain.providerName());
  console.log("  model:", brain.AI_MODEL);
  console.log("  base url:", brain.AI_BASE_URL);

  if (!brain.isConfigured()) {
    console.log("AI not configured — set AI_API_KEY or use the free endpoint.");
    return;
  }

  const history = [
    { role: "user", content: "Halo, siapa kamu?" },
    { role: "assistant", content: "Halo! Aku Sulfuric, bot Discord yang ramah >w<" },
    { role: "user", content: "Ubah pesan ini menjadi satu baris." },
  ];
  const memories = ["Suka muzik metal", "Sedang belajar bahasa Jepang"];

  try {
    console.log("\nAsking AI...");
    const reply = await brain.ask("Kenapa kamu suka batu?", history, memories);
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