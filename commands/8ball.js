// commands/8ball.js — ask the magic 8-ball.
const { SlashCommandBuilder } = require("discord.js");
const { answers } = require("../lib/helpers");

const data = new SlashCommandBuilder().setName("8ball").setDescription("Ask the magic 8-ball").addStringOption((o) => o.setName("question").setDescription("Question").setRequired(true));

async function execute(interaction, ctx) {
  const q = interaction.options.getString("question", true);
  return interaction.reply(`Question: ${q}\nAnswer: **${answers[Math.floor(Math.random() * answers.length)]}** >w<`);
}

module.exports = { data, execute };
