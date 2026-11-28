// commands/list.js — show the song queue.
const { SlashCommandBuilder } = require("discord.js");
const music = require("../music");

const data = new SlashCommandBuilder().setName("list").setDescription("Show the song queue");

async function execute(interaction, ctx) {
  return interaction.reply(music.list(interaction.guild));
}

module.exports = { data, execute };
