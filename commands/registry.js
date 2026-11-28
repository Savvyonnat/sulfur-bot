// Command registry for Sulfuric.
// Every command lives in this folder as its own file. Each file exports:
//   data   -> a discord.js SlashCommandBuilder (the command metadata)
//   execute-> async function (interaction, ctx) that runs the command
//
// Newcomers: to add a command, create a new file in this folder and export
// { data, execute }. It is loaded automatically on startup — no other file
// needs to be touched.
//
// Context passed to execute():
//   db     -> the runtime database (database.json)
//   client -> the discord.js Client

const fs = require("fs");
const path = require("path");

const COMMANDS_DIR = path.join(__dirname, "");

function loadCommands() {
  const commands = [];
  let loaded = 0;
  let failed = 0;

  if (!fs.existsSync(COMMANDS_DIR)) {
    console.warn("[Sulfuric] commands/ folder not found at", COMMANDS_DIR);
    return commands;
  }

  // Scan sub-folders first (mod/, utility/, ...), then the root commands/ folder.
  const scanFolder = (folder) => {
    const items = fs.readdirSync(folder);
    // Sort so groups appear in a stable order.
    items.sort((a, b) => {
      const subA = fs.statSync(path.join(folder, a)).isDirectory() ? 0 : 1;
      const subB = fs.statSync(path.join(folder, b)).isDirectory() ? 0 : 1;
      if (subA !== subB) return subA - subB;
      return a.localeCompare(b);
    });
    for (const item of items) {
      const full = path.join(folder, item);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) scanFolder(full);
      else if (item.endsWith(".js") && item !== "registry.js") {
        try {
          const { data, execute } = require(full);
          if (!data?.name || !execute) {
            console.warn(`[Sulfuric] ${full} missing "data" or "execute"`, full);
            failed++;
            continue;
          }
          commands.push({ data, execute });
          loaded++;
        } catch (e) {
          console.error(`[Sulfuric] failed to load ${full}:`, e.message);
          failed++;
        }
      }
    }
  };

  scanFolder(COMMANDS_DIR);
  console.log(`[Sulfuric] loaded ${loaded} command${loaded === 1 ? "" : "s"}${failed ? `, ${failed} failed to load` : ""}`);
  return commands;
}

module.exports = { loadCommands, COMMANDS_DIR };
