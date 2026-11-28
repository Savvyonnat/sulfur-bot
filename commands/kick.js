// commands/kick.js — kick a member.
const { SlashCommandBuilder } = require("discord.js");
const { hasPerm, NO_PERMISSION, targetError, requirePermission } = require("../lib/helpers");
const { PermissionFlagsBits } = require("discord.js");
const { getMember } = require("../lib/command-utils");

const data = new SlashCommandBuilder()
  .setName("kick")
  .setDescription("Kick a member")
  .addUserOption((o) => o.setName("user").setDescription("Member to kick").setRequired(true))
  .addStringOption((o) => o.setName("reason").setDescription("Reason"));

async function execute(interaction, ctx) {
  if (!(await requirePermission(interaction, PermissionFlagsBits.KickMembers))) return;
  const user = interaction.options.getUser("user", true);
  const reason = interaction.options.getString("reason") || "No reason provided.";
  const target = await getMember(interaction, user.id);
  if (!target) return interaction.reply({ content: "That member is not in the server.", ephemeral: true });
  const err = targetError(interaction, target);
  if (err) return interaction.reply({ content: err, ephemeral: true });
  if (!target.kickable) return interaction.reply({ content: "Sulfuric cannot kick this member. Check the role hierarchy.", ephemeral: true });
  await target.kick(reason);
  return interaction.reply(`**${user.tag}** has been kicked.\nReason: ${reason}`);
}

module.exports = { data, execute };
