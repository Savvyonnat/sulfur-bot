// commands/afk.js — set or clear your AFK status.
const { SlashCommandBuilder } = require("discord.js");
const { saveDB } = require("../lib/state");

const data = new SlashCommandBuilder().setName("afk").setDescription("Set or clear your AFK status")
  .addStringOption((o) => o.setName("message").setDescription("AFK message (leave empty to clear)"));

async function execute(interaction, ctx) {
  const key = `${interaction.guild.id}:${interaction.user.id}`;
  const text = interaction.options.getString("message")?.trim();
  if (!text) {
    delete ctx.db.afk[key];
    saveDB(ctx.db);
    return interaction.reply({ content: "Welcome back! Your AFK status is cleared. >w<", ephemeral: true });
  }
  ctx.db.afk[key] = { message: text.slice(0, 200), since: Date.now() };
  saveDB(ctx.db);
  return interaction.reply({ content: `You are now AFK: ${text.slice(0, 200)} >w<`, ephemeral: true });
}

module.exports = { data, execute };
