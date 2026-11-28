// scripts/run.js — run Sulfuric and keep logs in bot.log so a long-lived bot
// can be started from a one-shot terminal command and observed afterwards.

const fs = require("fs");
const path = require("path");

const logPath = path.join(__dirname, "..", "bot.log");
const logStream = fs.createWriteStream(logPath, { flags: "a" });

// Mirror console output into bot.log (and to the real console).
const orig = { log: console.log, error: console.error, warn: console.warn };
for (const [key, fn] of Object.entries(orig)) {
  console[key] = (...args) => {
    const line = `[${new Date().toISOString()}] ` + args.map((a) => String(a)).join(" ") + "\n";
    logStream.write(line);
    orig[key](...args);
  };
}

// dotenv is already required at the top of index.js; just load the client.
require("../index.js");
