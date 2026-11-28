// commands/about.js — about Sulfuric.
const { SlashCommandBuilder } = require("discord.js");
const { EmbedBuilder } = require("discord.js");
const { providerName } = require("../ai");
const { uptime } = require("../lib/helpers");

const data = new SlashCommandBuilder().setName("about").setDescription("About Sulfuric");

async function execute(interaction, ctx) {
  const embed = new EmbedBuilder()
    .setColor(0x5865F2)
    .setTitle("About Sulfuric")
    .setDescription("Discord bot with moderation, security, roles and channel tools, accurate weather, gifts, giveaways, and fun commands.")
    .addFields(
      { name: "Latency", value: `${interaction.client.ws.ping}ms`, inline: true },
      { name: "Uptime", value: uptime(), inline: true },
      { name: "Servers", value: `${interaction.client.guilds.cache.size}`, inline: true },
      { name: "AI", value: providerName(), inline: true },
      { name: "Version", value: "5.0.0", inline: true }
    )
    .setTimestamp();
  return interaction.reply({ embeds: [embed] });
}

module.exports = { data, execute };
