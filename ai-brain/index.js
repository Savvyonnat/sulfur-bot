// ai-brain/index.js — entry point for the Sulfuric AI brain.
//
// The Discord bot should require this file and call .ask() or .askWithRetry().
// It is intentionally separate from the core bot so a brain update cannot
// break slash commands or moderation.
//
// Usage:
//   const brain = require("./ai-brain");
//   const reply = await brain.ask("Hello", history, memories);

const brain = require("./brain");

module.exports = brain;