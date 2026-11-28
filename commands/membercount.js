// commands/membercount.js — show member statistics.
const { SlashCommandBuilder } = require("discord.js");
const { EmbedBuilder } = require("discord.js");

const data = new SlashCommandBuilder().setName("membercount").setDescription("Show member statistics");

async function execute(interaction, ctx) {
  const g = interaction.guild;
  const members = [...g.members.cache.values()];
  const bots = members.filter((m) => m.user?.bot).length;
  const embed = new EmbedBuilder()
    .setColor(0x5865F2)
    .setTitle(g.name)
    .addFields(
      { name: "Total members", value: `${g.memberCount}`, inline: true },
      { name: "Humans", value: `${g.memberCount - bots}`, inline: true },
      { name: "Bots", value: `${bots}`, inline: true }
    )
    .setTimestamp();
  return interaction.reply({ embeds: [embed] });
}

module.exports = { data, execute };
