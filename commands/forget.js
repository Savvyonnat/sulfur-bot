// commands/forget.js — forget a remembered fact.
const { SlashCommandBuilder } = require("discord.js");
const { forget } = require("../memory");
const { saveDB } = require("../lib/state");

const data = new SlashCommandBuilder()
  .setName("forget")
  .setDescription("Forget a remembered fact")
  .addStringOption((o) => o.setName("query").setDescription("Fact text or #number").setRequired(true));

async function execute(interaction, ctx) {
  const res = forget(ctx.db, interaction.guild.id, interaction.user.id, interaction.options.getString("query", true));
  saveDB(ctx.db);
  return interaction.reply({ content: res.ok ? `Forgot: **${res.removed}**. >w<` : "I do not have that in memory.", ephemeral: true });
}

module.exports = { data, execute };
