// commands/afkvc.js — keep Sulfuric in a voice channel (AFK mode).
const { SlashCommandBuilder } = require("discord.js");
const music = require("../music");

const data = new SlashCommandBuilder()
  .setName("afkvc")
  .setDescription("Keep Sulfuric in a voice channel (AFK mode)")
  .addBooleanOption((o) => o.setName("enabled").setDescription("On or off").setRequired(true))
  .addChannelOption((o) => o.setName("channel").setDescription("Voice channel (default: your current one)"));

async function execute(interaction, ctx) {
  const enabled = interaction.options.getBoolean("enabled", true);
  if (!enabled) {
    await interaction.deferReply();
    return interaction.editReply(music.afkStop(interaction.guild));
  }
  let channel = interaction.options.getChannel("channel");
  if (channel && !channel.isVoiceBased?.()) return interaction.reply({ content: "That is not a voice channel. >w<", ephemeral: true });
  if (!channel) channel = interaction.member?.voice?.channel || null;
  await interaction.deferReply();
  return interaction.editReply(await music.afkStart(interaction.guild, channel));
}

module.exports = { data, execute };
