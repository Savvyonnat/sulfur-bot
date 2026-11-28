// commands/fact.js — tell a random fact.
const { SlashCommandBuilder } = require("discord.js");
const { facts } = require("../lib/helpers");

const data = new SlashCommandBuilder().setName("fact").setDescription("Tell a random fact");

async function execute(interaction, ctx) {
  return interaction.reply(facts[Math.floor(Math.random() * facts.length)]);
}

module.exports = { data, execute };
