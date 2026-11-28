// commands/timeout.js — timeout a member.
const { SlashCommandBuilder } = require("discord.js");
const { hasPerm, NO_PERMISSION, targetError, requirePermission } = require("../lib/helpers");
const { PermissionFlagsBits } = require("discord.js");
const { getMember } = require("../lib/command-utils");

const data = new SlashCommandBuilder()
  .setName("timeout")
  .setDescription("Timeout a member")
  .addUserOption((o) => o.setName("user").setDescription("Member to timeout").setRequired(true))
  .addIntegerOption((o) => o.setName("minutes").setDescription("Duration in minutes").setMinValue(1).setMaxValue(40320).setRequired(true))
  .addStringOption((o) => o.setName("reason").setDescription("Reason"));

async function execute(interaction, ctx) {
  if (!(await requirePermission(interaction, PermissionFlagsBits.ModerateMembers))) return;
  const user = interaction.options.getUser("user", true);
  const minutes = interaction.options.getInteger("minutes", true);
  const reason = interaction.options.getString("reason") || "No reason provided.";
  const target = await getMember(interaction, user.id);
  if (!target) return interaction.reply({ content: "That member is not in the server.", ephemeral: true });
  const err = targetError(interaction, target);
  if (err) return interaction.reply({ content: err, ephemeral: true });
  if (!target.moderatable) return interaction.reply({ content: "Sulfuric cannot timeout this member. Check the role hierarchy.", ephemeral: true });
  await target.timeout(minutes * 60000, reason);
  return interaction.reply(`**${user.tag}** has been timed out for **${minutes} minutes**.\nReason: ${reason}`);
}

module.exports = { data, execute };
