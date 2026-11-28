// commands/stop.js — stop playback and clear the queue.
const { SlashCommandBuilder } = require("discord.js");
const music = require("../music");

const data = new SlashCommandBuilder().setName("stop").setDescription("Stop playback and clear the queue");

async function execute(interaction, ctx) {
  await interaction.deferReply();
  return interaction.editReply(music.stop(interaction.guild));
}

module.exports = { data, execute };
