// commands/play.js — play a song in a voice channel.
const { SlashCommandBuilder } = require("discord.js");
const music = require("../music");

const data = new SlashCommandBuilder()
  .setName("play")
  .setDescription("Play a song in a voice channel")
  .addStringOption((o) => o.setName("query").setDescription("Song title or YouTube URL").setRequired(true));

async function execute(interaction, ctx) {
  const query = interaction.options.getString("query", true);
  await interaction.deferReply();
  return interaction.editReply(await music.play(interaction.guild, interaction.member, query));
}

module.exports = { data, execute };
