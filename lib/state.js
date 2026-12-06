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
      afk: d.afk || {}
    };
  } catch (e) {
    console.error("Failed to read database.json:", e.message);
    return { warnings: {}, joins: {}, security: {}, automod: {}, afk: {} };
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

// Per-user AI conversation history.
const aiHistory = new Map();

module.exports = { db, saveDB, vcJoins, aiHistory };
