// scripts/setup.js — guided first-run setup for newcomers.
// Run this once after cloning to get Sulfuric running.
//
//   node scripts/setup.js
//
// It will:
//   1. Check the Node.js version (needs 20 or newer)
//   2. Install dependencies with npm install
//   3. Create .env from .env.example if it is missing
//   4. Print a ready-to-use invite link for your bot
//   5. Tell you how to start the bot (dependencies are already installed)

const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { fileURLToPath } = require("url");

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(DIR, "..");
const ENV_EXAMPLE = path.join(ROOT, ".env.example");
const ENV_FILE = path.join(ROOT, ".env");

function step(title) {
  console.log("\n" + "=".repeat(60));
  console.log(title);
  console.log("=".repeat(60));
}

function fail(msg) {
  console.error("❌ " + msg);
  process.exit(1);
}

// 1) Node version check -----------------------------------------------------------------
step("1. Checking Node.js version");
const nodeVer = process.versions.node.split(".").map(Number);
const major = nodeVer[0];
if (major < 20) fail(`Node.js 20+ is required (you have ${process.version}). Please install Node.js 20 or newer.`);
console.log(`✅ Node.js ${process.version} detected`);

// 2) Install dependencies ---------------------------------------------------------------
step("2. Installing dependencies (npm install)");
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const install = spawnSync(npm, ["install"], { cwd: ROOT, stdio: "inherit" });
if (install.status !== 0) fail("npm install failed. See errors above.");
console.log("✅ Dependencies installed");

// 3) Create .env -------------------------------------------------------------------------
step("3. Environment file");
if (fs.existsSync(ENV_FILE)) {
  console.log("✅ .env already exists — skipping (your secrets are safe).");
} else if (fs.existsSync(ENV_EXAMPLE)) {
  fs.copyFileSync(ENV_EXAMPLE, ENV_FILE);
  console.log("✅ Created .env from .env.example — fill in your Discord token and AI key.");
} else {
  fail("Could not find .env.example — this should be in the root folder.");
}

// 4) Print invite link -------------------------------------------------------------------
step("4. Invite the bot to your server");
const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;

if (!CLIENT_ID) {
  console.log("ℹ️  CLIENT_ID is not set in .env. Go to the Discord Developer Portal → OAuth2 → copy your Client ID.");
  console.log("   Then re-run:  node scripts/setup.js");
} else {
  // Recommended permissions for the bot to work in full.
  const PERM = [
    1 << 8,  // Connect (voice)
    1 << 9,  // Speak
    1 << 10, // View Channels
    1 << 13, // Send Messages
    1 << 14, // Embed Links
    1 << 15, // Read Message History
    1 << 16, // Manage Messages
    1 << 17, // Moderate Members
    1 << 18, // Kick Members
    1 << 19, // Ban Members
    1 << 20, // Manage Roles
    1 << 21, // Manage Channels
    1 << 22, // Manage Nicknames
    1 << 23, // Create Invite
    1 << 24, // Priority Speaker
    1 << 26, // Add Reactions
  ].reduce((a, b) => a + b, 0);

  const url = new URL("https://discord.com/api/oauth2/authorize");
  url.searchParams.set("client_id", CLIENT_ID);
  url.searchParams.set("permissions", PERM.toString());
  url.searchParams.set("scope", "bot applications.commands");

  console.log("✅ Copy this invite link and open it in your browser:");
  console.log("   " + url.toString());
  console.log("\n   The bot needs the permissions shown above. On first run, 'npm start'");
  console.log("   will automatically register all slash commands to this server.");
}

// 5) Start the bot ----------------------------------------------------------------------
step("5. Start the bot");
console.log("   Run:  npm start");
console.log("   (Or:  npm run dev  for auto-restart while you develop)");
console.log("\n   The bot will log in, set its presence, and register all slash commands.");
console.log("   For local development with auto-restart:  npm run dev");
console.log("   🔎 Full command reference: see the README.md in the project root.");
