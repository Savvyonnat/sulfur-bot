// templates/command.js — a known-good Discord.js "SlashCommandBuilder + execute"
// scaffold. Copy this file to commands/<your-command>.js and edit the parts
// marked with "TODO: ...".
//
// Structure every command file in this project follows:
//   1. require discord.js + shared helpers from "../lib/helpers" + db from "../lib/state"
//   2. Build `data` — the SlashCommandBuilder (the command's name, description, options)
//   3. Export `execute(interaction, ctx)` — the runtime logic
//   4. `module.exports = { data, execute }`
//
// `ctx` (passed by the entrypoint's dispatch) carries:
//   ctx.db      -> the runtime database (database.json) — mutate and save as needed
//   ctx.client  -> the discord.js Client
//   ctx.vcJoins -> voice-join times Map (lib/state.js)

const { SlashCommandBuilder } = require("discord.js");
const { hasPerm, NO_PERMISSION, requirePermission } = require("../lib/helpers");
const { PermissionFlagsBits } = require("discord.js");
const { getMember } = require("../lib/command-utils");
const { saveDB } = require("../lib/state");

// 1. The command metadata — this is what Discord registers.
const data = new SlashCommandBuilder()
  .setName("mycommand")                // TODO: change the command name (kebab-case)
  .setDescription("A one-line description of what the command does")
  .addStringOption((o) => o.setName("arg")
    .setDescription("An argument the user passes")
    .setRequired(false));

// 2. The runtime logic.
async function execute(interaction, ctx) {
  // a) Permission gate (optional). Remove or adapt the guard to taste.
  if (!(await requirePermission(interaction, PermissionFlagsBits.ManageGuild))) return;

  const arg = interaction.options.getString("arg")?.trim();

  // b) Do the work here...
  const reply = `Got: ${arg || "nothing"} >w<`;

  // c) Reply to the user.
  return interaction.reply(reply);
}

// 3. Export the two pieces Discord.js needs.
module.exports = { data, execute };
