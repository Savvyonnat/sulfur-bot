// commands/security.js — toggle anti-raid protection.
const { SlashCommandBuilder } = require("discord.js");
const { hasPerm, NO_PERMISSION, requirePermission } = require("../lib/helpers");
const { PermissionFlagsBits } = require("discord.js");
const { saveDB } = require("../lib/state");

const data = new SlashCommandBuilder()
  .setName("security")
  .setDescription("Configure anti-raid protection")
  .addBooleanOption((o) => o.setName("enabled").setDescription("Enable or disable security").setRequired(true));

async function execute(interaction, ctx) {
  if (!(await requirePermission(interaction, PermissionFlagsBits.ManageGuild))) return;
  const enabled = interaction.options.getBoolean("enabled", true);
  ctx.db.security[interaction.guild.id] = enabled;
  saveDB(ctx.db);
  return interaction.reply(`Security is now **${enabled ? "ON" : "OFF"}**.`);
}

module.exports = { data, execute };
