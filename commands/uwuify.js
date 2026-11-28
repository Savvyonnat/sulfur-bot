// commands/uwuify.js — turn text into uwu speak.
const { SlashCommandBuilder } = require("discord.js");

const data = new SlashCommandBuilder()
  .setName("uwuify")
  .setDescription("Uwuify text")
  .addStringOption((o) => o.setName("text").setDescription("Text").setRequired(true));

function uwuify(text) {
  return text.replace(/r|l/g, "w").replace(/R|L/g, "W").replace(/n([aeiou])/gi, "ny$1").replace(/ove/gi, "uv").replace(/\s+/g, " ").trim() + " >w<";
}

async function execute(interaction, ctx) {
  return interaction.reply(uwuify(interaction.options.getString("text", true)));
}

module.exports = { data, execute };
