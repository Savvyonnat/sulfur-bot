// commands/userinfo.js — view user information.
const { SlashCommandBuilder } = require("discord.js");
const { EmbedBuilder } = require("discord.js");
const { getMember } = require("../lib/command-utils");

const data = new SlashCommandBuilder()
  .setName("userinfo")
  .setDescription("View user information")
  .addUserOption((o) => o.setName("user").setDescription("User"));

async function execute(interaction, ctx) {
  const user = interaction.options.getUser("user") || interaction.user;
  const member = await getMember(interaction, user.id);
  const warnings = ctx.db.warnings[`${interaction.guild.id}:${user.id}`] || 0;
  const afk = ctx.db.afk[`${interaction.guild.id}:${user.id}`];
  const embed = new EmbedBuilder()
    .setColor(0x5865F2)
    .setTitle(user.tag)
    .setThumbnail(user.displayAvatarURL({ size: 256 }))
    .addFields(
      { name: "ID", value: `\`${user.id}\``, inline: true },
      { name: "Warnings", value: `${warnings}`, inline: true },
      { name: "Account created", value: `<t:${Math.floor(user.createdAt.getTime() / 1000)}:R>`, inline: true },
      { name: "Joined server", value: member?.joinedAt ? `<t:${Math.floor(member.joinedAt.getTime() / 1000)}:R>` : "Unknown", inline: true }
    );
  if (afk) embed.setDescription(`AFK: ${afk.message}`);
  embed.setTimestamp();
  return interaction.reply({ embeds: [embed] });
}

module.exports = { data, execute };
