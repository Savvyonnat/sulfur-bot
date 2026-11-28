// commands/ai.js — chat with Sulfuric's AI (OpenAI-compatible).
const { SlashCommandBuilder } = require("discord.js");
const { providerName, askAI } = require("../ai");
const { cooldownLeft, aiHistory } = require("../lib/state");
const { render } = require("../memory");

const data = new SlashCommandBuilder()
  .setName("ai")
  .setDescription("Chat with Sulfuric's AI")
  .addStringOption((o) => o.setName("message").setDescription("Message for Sulfuric").setRequired(true));

async function execute(interaction, ctx) {
  const prompt = interaction.options.getString("message", true);
  const key = `${interaction.guild.id}:${interaction.user.id}`;
  const wait = cooldownLeft(key);
  if (wait) return interaction.reply({ content: `AI lagi sibuk, coba lagi dalam ${wait} detik. >w<`, ephemeral: true });
  const history = aiHistory.get(key) || [];
  await interaction.deferReply();
  try {
    const text = await askAI(prompt, history, render(ctx.db, interaction.guild.id, interaction.user.id));
    history.push({ role: "user", content: prompt }, { role: "assistant", content: text });
    aiHistory.set(key, history.slice(-8));
    return interaction.editReply(text);
  } catch (e) {
    console.error("AI:", e.message);
    return interaction.editReply("My AI could not answer right now. Please try again in a moment. >w<");
  }
}

module.exports = { data, execute };
