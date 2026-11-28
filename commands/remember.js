// commands/remember.js — tell Sulfuric to remember something about you.
const { SlashCommandBuilder } = require("discord.js");
const { remember } = require("../memory");
const { saveDB } = require("../lib/state");

const data = new SlashCommandBuilder()
  .setName("remember")
  .setDescription("Tell Sulfuric to remember something about you")
  .addStringOption((o) => o.setName("fact").setDescription("What to remember").setRequired(true));

async function execute(interaction, ctx) {
  const fact = interaction.options.getString("fact", true);
  const res = remember(ctx.db, interaction.guild.id, interaction.user.id, fact);
  if (!res.ok) {
    const msg = res.reason === "duplicate" ? "I already remember that. >w<" : "That is too long to remember.";
    return interaction.reply({ content: msg, ephemeral: true });
  }
  saveDB(ctx.db);
  return interaction.reply({ content: `Got it, I will remember: **${fact}**. >w<`, ephemeral: true });
}

module.exports = { data, execute };
