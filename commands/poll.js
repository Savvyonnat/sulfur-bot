// commands/poll.js — create a reaction poll.
const { SlashCommandBuilder } = require("discord.js");
const { EmbedBuilder } = require("discord.js");
const { POLL_REACTIONS } = require("../lib/helpers");

const data = new SlashCommandBuilder()
  .setName("poll")
  .setDescription("Create a reaction poll")
  .addStringOption((o) => o.setName("question").setDescription("Poll question").setRequired(true))
  .addStringOption((o) => o.setName("option1").setDescription("First option").setRequired(true))
  .addStringOption((o) => o.setName("option2").setDescription("Second option").setRequired(true))
  .addStringOption((o) => o.setName("option3").setDescription("Third option"))
  .addStringOption((o) => o.setName("option4").setDescription("Fourth option"))
  .addStringOption((o) => o.setName("option5").setDescription("Fifth option"));

async function execute(interaction, ctx) {
  const q = interaction.options.getString("question", true);
  const opts = [1, 2, 3, 4, 5].map((n) => interaction.options.getString(`option${n}`)).filter(Boolean);
  if (opts.length < 2) return interaction.reply({ content: "Give me at least two options for the poll.", ephemeral: true });
  const embed = new EmbedBuilder()
    .setColor(0x5865F2)
    .setTitle(`Poll: ${q}`)
    .setDescription(opts.map((o, idx) => `${POLL_REACTIONS[idx]} ${o}`).join("\n"))
    .setFooter({ text: `Poll by ${interaction.user.tag}` })
    .setTimestamp();
  const msg = await interaction.reply({ embeds: [embed], fetchReply: true });
  for (let idx = 0; idx < opts.length; idx++) await msg.react(POLL_REACTIONS[idx]).catch(() => {});
}

module.exports = { data, execute };
