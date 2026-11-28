// commands/joke.js — tell a joke.
const { SlashCommandBuilder } = require("discord.js");
const { jokes } = require("../lib/helpers");

const data = new SlashCommandBuilder().setName("joke").setDescription("Tell a joke");

async function execute(interaction, ctx) {
  return interaction.reply(jokes[Math.floor(Math.random() * jokes.length)]);
}

module.exports = { data, execute };
