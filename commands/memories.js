// commands/memories.js — list what Sulfuric remembers about you.
const { SlashCommandBuilder } = require("discord.js");
const { listFacts } = require("../memory");

const data = new SlashCommandBuilder().setName("memories").setDescription("List what Sulfuric remembers about you");

async function execute(interaction, ctx) {
  const list = listFacts(ctx.db, interaction.guild.id, interaction.user.id);
  if (!list.length) return interaction.reply("I do not remember anything about you yet.");
  return interaction.reply(list.map((f, n) => `**#${n + 1}** ${f}`).join("\n"));
}

module.exports = { data, execute };
