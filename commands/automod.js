// commands/automod.js — toggle the local toxic-message AutoMod.
const { SlashCommandBuilder } = require("discord.js");
const { hasPerm, NO_PERMISSION, requirePermission } = require("../lib/helpers");
const { PermissionFlagsBits } = require("discord.js");
const { saveDB } = require("../lib/state");

const data = new SlashCommandBuilder()
  .setName("automod")
  .setDescription("Configure toxic-message AutoMod")
  .addBooleanOption((o) => o.setName("enabled").setDescription("Enable or disable AutoMod").setRequired(true));

async function execute(interaction, ctx) {
  if (!(await requirePermission(interaction, PermissionFlagsBits.ManageGuild))) return;
  const enabled = interaction.options.getBoolean("enabled", true);
  ctx.db.automod[interaction.guild.id] = enabled;
  saveDB(ctx.db);
  return interaction.reply(`AutoMod is now **${enabled ? "ON" : "OFF"}**. Toxic matching messages are deleted and warned when it is ON. >w<`);
}

module.exports = { data, execute };
