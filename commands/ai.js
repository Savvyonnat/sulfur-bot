// commands/ai.js — chat with Sulfuric's AI brain.
const { SlashCommandBuilder } = require("discord.js");
const brain = require("../ai-brain");
const { askWithFallback } = require("../lib/brain-client");
const { aiHistory } = require("../lib/state");

const data = new SlashCommandBuilder()
  .setName("ai")
  .setDescription("Chat with Sulfuric's AI")
  .addStringOption((o) => o.setName("message").setDescription("Message for Sulfuric").setRequired(true));

async function execute(interaction) {
  const prompt = interaction.options.getString("message", true);
  const key = `${interaction.guild.id}:${interaction.user.id}`;
  const wait = brain.checkCooldown(interaction.user.id);
  if (wait) return interaction.reply({ content: `AI lagi sibuk, coba lagi dalam ${wait} detik. >w<`, ephemeral: true });
  const history = aiHistory.get(key) || [];
  if (!interaction.deferred && !interaction.replied) {
    await interaction.deferReply();
  }
  try {
    const text = await askWithFallback(prompt, history);
    history.push({ role: "user", content: prompt }, { role: "assistant", content: text });
    aiHistory.set(key, history.slice(-8));
    return interaction.editReply(text);
  } catch (e) {
    console.error("AI:", e.message);
    return interaction.editReply("My AI could not answer right now. Please try again in a moment. >w<");
  }
}

module.exports = { data, execute };
