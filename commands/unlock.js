// commands/unlock.js — unlock a channel so everyone can speak again.
const { SlashCommandBuilder } = require("discord.js");
const { hasPerm, NO_PERMISSION, requirePermission } = require("../lib/helpers");
const { PermissionFlagsBits } = require("discord.js");

const data = new SlashCommandBuilder()
  .setName("unlock")
  .setDescription("Unlock this channel")
  .addChannelOption((o) => o.setName("channel").setDescription("Channel (default: this one)"));

async function execute(interaction, ctx) {
  if (!(await requirePermission(interaction, PermissionFlagsBits.ManageChannels))) return;
  const channel = interaction.options.getChannel("channel") || interaction.channel;
  if (!channel?.isTextBased?.()) return interaction.reply({ content: "That is not a text channel.", ephemeral: true });
  await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: null }, { reason: `unlock by ${interaction.user.tag}` }).catch(() => {});
  return interaction.reply(`Unlocked **${channel.name}**. >w<`);
}

module.exports = { data, execute };
