// commands/ban.js — ban a member.
// Drop this file into commands/ and it works. Add your own SlashCommandBuilder
// export named `data`, and an async `execute(interaction, ctx)` export.

const { SlashCommandBuilder } = require("discord.js");
const { hasPerm, NO_PERMISSION, targetError, requirePermission } = require("../lib/helpers");
const { PermissionFlagsBits } = require("discord.js");
const { getMember } = require("../lib/command-utils");

const data = new SlashCommandBuilder()
  .setName("ban")
  .setDescription("Ban a member")
  .addUserOption((o) => o.setName("user").setDescription("Member to ban").setRequired(true))
  .addStringOption((o) => o.setName("reason").setDescription("Reason"));

async function execute(interaction, ctx) {
  if (!(await requirePermission(interaction, PermissionFlagsBits.BanMembers))) return;
  const user = interaction.options.getUser("user", true);
  const reason = interaction.options.getString("reason") || "No reason provided.";
  const target = await getMember(interaction, user.id);
  if (!target) return interaction.reply({ content: "That member is not in the server.", ephemeral: true });
  const err = targetError(interaction, target);
  if (err) return interaction.reply({ content: err, ephemeral: true });
  if (!target.bannable) return interaction.reply({ content: "Sulfuric cannot ban this member. Check the role hierarchy.", ephemeral: true });
  await target.ban({ reason });
  return interaction.reply(`**${user.tag}** has been banned.\nReason: ${reason}`);
}

module.exports = { data, execute };
