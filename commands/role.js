// commands/role.js — add/remove roles from a member.
const { SlashCommandBuilder } = require("discord.js");
const { hasPerm, NO_PERMISSION, requirePermission } = require("../lib/helpers");
const { PermissionFlagsBits } = require("discord.js");
const { getMember } = require("../lib/command-utils");

const data = new SlashCommandBuilder()
  .setName("role")
  .setDescription("Manage roles")
  .addSubcommand((s) => s.setName("add").setDescription("Add a role to a member").addUserOption((o) => o.setName("user").setDescription("Member").setRequired(true)).addRoleOption((o) => o.setName("role").setDescription("Role").setRequired(true)))
  .addSubcommand((s) => s.setName("remove").setDescription("Remove a role from a member").addUserOption((o) => o.setName("user").setDescription("Member").setRequired(true)).addRoleOption((o) => o.setName("role").setDescription("Role").setRequired(true)));

async function execute(interaction, ctx) {
  if (!(await requirePermission(interaction, PermissionFlagsBits.ManageRoles))) return;
  const sub = interaction.options.getSubcommand();
  const user = interaction.options.getUser("user", true);
  const role = interaction.options.getRole("role", true);
  const target = await getMember(interaction, user.id);
  if (!target) return interaction.reply({ content: "That member is not in the server.", ephemeral: true });
  const me = interaction.guild.members.me;
  if (role.managed || role.position >= me.roles.highest.position) return interaction.reply({ content: "Sulfuric cannot manage that role.", ephemeral: true });
  if (target.roles.highest.position >= me.roles.highest.position) return interaction.reply({ content: "Sulfuric cannot manage that member.", ephemeral: true });
  if (sub === "remove") {
    await target.roles.remove(role, `Removed by ${interaction.user.tag}`).catch(() => {});
    return interaction.reply(`Removed **${role.name}** from **${user.tag}**. >w<`);
  }
  await target.roles.add(role, `Added by ${interaction.user.tag}`).catch(() => {});
  return interaction.reply(`Added **${role.name}** to **${user.tag}** >w<`);
}

module.exports = { data, execute };
