// commands/slowmode.js — set channel slowmode.
const { SlashCommandBuilder } = require("discord.js");
const { hasPerm, NO_PERMISSION, requirePermission } = require("../lib/helpers");
const { PermissionFlagsBits } = require("discord.js");

const data = new SlashCommandBuilder()
  .setName("slowmode")
  .setDescription("Set channel slowmode")
  .addIntegerOption((o) => o.setName("seconds").setDescription("Seconds between messages (0 to disable)").setMinValue(0).setMaxValue(21600).setRequired(true));

async function execute(interaction, ctx) {
  if (!(await requirePermission(interaction, PermissionFlagsBits.ManageChannels))) return;
  const seconds = interaction.options.getInteger("seconds", true);
  await interaction.channel.setRateLimitPerUser(seconds, `Set by ${interaction.user.tag}`).catch(() => {});
  return interaction.reply(seconds === 0 ? "Slowmode disabled. >w<" : `Slowmode set to **${seconds} seconds**. >w<`);
}

module.exports = { data, execute };
