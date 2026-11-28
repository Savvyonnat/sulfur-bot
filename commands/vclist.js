// commands/vclist.js — show who is in a voice channel and for how long.
const { SlashCommandBuilder } = require("discord.js");
const { buildVcList } = require("../lib/helpers");
const { vcJoins } = require("../lib/state");
const music = require("../music");

const data = new SlashCommandBuilder()
  .setName("vclist")
  .setDescription("Show who is in a voice channel and for how long")
  .addChannelOption((o) => o.setName("channel").setDescription("Voice channel (default: yours)"));

async function execute(interaction, ctx) {
  const channel = interaction.options.getChannel("channel") || interaction.member?.voice?.channel || null;
  if (!channel || !channel.isVoiceBased?.()) {
    return interaction.reply({ content: "Join a voice channel, or tell me which one. >w<", ephemeral: true });
  }
  const text = buildVcList(interaction.guild, channel, vcJoins, music);
  return interaction.reply(text);
}

module.exports = { data, execute };
