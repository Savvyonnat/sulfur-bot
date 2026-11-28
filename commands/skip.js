// commands/skip.js — skip the current song.
const { SlashCommandBuilder } = require("discord.js");
const music = require("../music");

const data = new SlashCommandBuilder().setName("skip").setDescription("Skip the current song");

async function execute(interaction, ctx) {
  await interaction.deferReply();
  return interaction.editReply(music.skip(interaction.guild));
}

module.exports = { data, execute };
