// commands/invite.js — create an invite link for this channel.
const { SlashCommandBuilder } = require("discord.js");
const { hasPerm, NO_PERMISSION } = require("../lib/helpers");
const { PermissionFlagsBits } = require("discord.js");

const data = new SlashCommandBuilder()
  .setName("invite")
  .setDescription("Create an invite link for this channel");

async function execute(interaction, ctx) {
  if (!hasPerm(interaction.member, PermissionFlagsBits.CreateInstantInvite)) return interaction.reply({ content: "I need Create Invite permission in this channel.", ephemeral: true });
  const invite = await interaction.channel.createInvite({ maxAge: 0, maxUses: 0, unique: true, reason: `Created by ${interaction.user.tag}` }).catch(() => null);
  return interaction.reply(invite ? `Invite link: https://discord.gg/${invite.code}` : "I could not create an invite here.");
}

module.exports = { data, execute };
