// commands/coinflip.js — flip a coin.
const { SlashCommandBuilder } = require("discord.js");

const data = new SlashCommandBuilder().setName("coinflip").setDescription("Flip a coin");

async function execute(interaction, ctx) {
  return interaction.reply(`Result: **${Math.random() < 0.5 ? "Heads" : "Tails"}** >w<`);
}

module.exports = { data, execute };
