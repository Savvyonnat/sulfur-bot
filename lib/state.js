// Shared runtime state for Sulfuric.
// Both index.js and the command files mutate this state, so it lives in one
// place instead of being passed around manually. `db` mirrors database.json;
// `vcJoins` tracks when a member last joined a voice channel (for /vclist).

const fs = require("fs");
const path = require("path");

const DB_FILE = path.join(__dirname, "..", "database.json");

function loadDB() {
  try {
    const d = fs.existsSync(DB_FILE) ? JSON.parse(fs.readFileSync(DB_FILE, "utf8")) : {};
    return {
      warnings: d.warnings || {},
      joins: d.joins || {},
      security: d.security || {},
      automod: d.automod || {},
      gifts: d.gifts || {},
      afk: d.afk || {},
      memory: d.memory || {}
    };
  } catch (e) {
    console.error("Failed to read database.json:", e.message);
    return { warnings: {}, joins: {}, security: {}, automod: {}, gifts: {}, afk: {}, memory: {} };
  }
}

function saveDB(db) {
  try {
    const tmp = DB_FILE + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
    fs.renameSync(tmp, DB_FILE);
  } catch (e) {
    console.error("Failed to save database:", e.message);
  }
}

// Loaded once at startup; commands can mutate it directly.
const db = loadDB();

// `${guildId}:${userId}` -> epoch ms when they joined their current voice channel.
const vcJoins = new Map();

// AI conversation history + cooldown guard per user.
const aiHistory = new Map();
const aiCooldowns = new Map();
const AI_COOLDOWN_MS = Number(process.env.AI_COOLDOWN_MS || 5000);

function cooldownLeft(key) {
  const last = aiCooldowns.get(key) || 0;
  const left = AI_COOLDOWN_MS - (Date.now() - last);
  if (left > 0) return Math.ceil(left / 1000);
  aiCooldowns.set(key, Date.now());
  return 0;
}

module.exports = { db, saveDB, vcJoins, aiHistory, aiCooldowns, AI_COOLDOWN_MS, cooldownLeft };
