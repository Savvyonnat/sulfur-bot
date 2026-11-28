// commands/dice.js — roll a die.
const { SlashCommandBuilder } = require("discord.js");

const data = new SlashCommandBuilder().setName("dice").setDescription("Roll a die").addIntegerOption((o) => o.setName("sides").setDescription("Number of sides").setMinValue(2).setMaxValue(100));

async function execute(interaction, ctx) {
  const sides = interaction.options.getInteger("sides") || 6;
  return interaction.reply(`D${sides}: **${Math.floor(Math.random() * sides) + 1}** >w<`);
}

module.exports = { data, execute };
