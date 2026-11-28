// commands/serverinfo.js — view server information.
const { SlashCommandBuilder } = require("discord.js");
const { EmbedBuilder } = require("discord.js");

const data = new SlashCommandBuilder().setName("serverinfo").setDescription("View server information");

async function execute(interaction, ctx) {
  const g = interaction.guild;
  const owner = g.members.cache.get(g.ownerId)?.user?.tag || "Unknown";
  const embed = new EmbedBuilder()
    .setColor(0x5865F2)
    .setTitle(g.name)
    .setThumbnail(g.iconURL({ size: 256 }))
    .addFields(
      { name: "Owner", value: owner, inline: true },
      { name: "Members", value: `${g.memberCount}`, inline: true },
      { name: "Channels", value: `${g.channels.cache.size}`, inline: true },
      { name: "Roles", value: `${g.roles.cache.size}`, inline: true },
      { name: "Boosts", value: `${g.premiumSubscriptionCount || 0}`, inline: true },
      { name: "Created", value: `<t:${Math.floor(g.createdAt.getTime() / 1000)}:R>`, inline: true },
      { name: "Security", value: ctx.db.security[g.id] !== false ? "ON" : "OFF", inline: true },
      { name: "AutoMod", value: ctx.db.automod[g.id] !== false ? "ON" : "OFF", inline: true }
    )
    .setFooter({ text: `Server ID: ${g.id}` })
    .setTimestamp();
  return interaction.reply({ embeds: [embed] });
}

module.exports = { data, execute };
