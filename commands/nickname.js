// commands/nickname.js — change a member nickname.
const { SlashCommandBuilder } = require("discord.js");
const { hasPerm, NO_PERMISSION } = require("../lib/helpers");
const { PermissionFlagsBits } = require("discord.js");
const { getMember } = require("../lib/command-utils");

const data = new SlashCommandBuilder()
  .setName("nickname")
  .setDescription("Change a member nickname")
  .addUserOption((o) => o.setName("user").setDescription("Member").setRequired(true))
  .addStringOption((o) => o.setName("name").setDescription("New nickname (leave empty to clear)"));

async function execute(interaction, ctx) {
  if (!hasPerm(interaction.member, PermissionFlagsBits.ManageNicknames)) return interaction.reply({ content: "You need Manage Nicknames to use this command.", ephemeral: true });
  const user = interaction.options.getUser("user", true);
  const target = await getMember(interaction, user.id);
  if (!target) return interaction.reply({ content: "That member is not in the server.", ephemeral: true });
  const newName = interaction.options.getString("name")?.slice(0, 32) || null;
  await target.setNickname(newName, `Changed by ${interaction.user.tag}`).catch(() => {});
  return interaction.reply(newName ? `Nickname for **${user.tag}** is now **${newName}**. >w<` : `Nickname for **${user.tag}** cleared. >w<`);
}

module.exports = { data, execute };
