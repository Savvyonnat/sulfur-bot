// commands/say.js — send a message as Sulfuric.
const { SlashCommandBuilder } = require("discord.js");
const { hasPerm, NO_PERMISSION, requirePermission } = require("../lib/helpers");
const { PermissionFlagsBits } = require("discord.js");

const data = new SlashCommandBuilder()
  .setName("say")
  .setDescription("Send a message as Sulfuric")
  .addStringOption((o) => o.setName("text").setDescription("Message text").setRequired(true));

async function execute(interaction, ctx) {
  if (!(await requirePermission(interaction, PermissionFlagsBits.ManageMessages))) return;
  const text = interaction.options.getString("text", true).slice(0, 2000);
  await interaction.deferReply({ ephemeral: true });
  await interaction.deleteReply();
  return interaction.channel.send(text).catch(() => {});
}

module.exports = { data, execute };
