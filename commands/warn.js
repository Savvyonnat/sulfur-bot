// commands/warn.js — manage warnings (/warn add|revoke|list).
const { SlashCommandBuilder } = require("discord.js");
const { hasPerm, NO_PERMISSION, targetError, requirePermission } = require("../lib/helpers");
const { PermissionFlagsBits } = require("discord.js");
const { getMember } = require("../lib/command-utils");
const { saveDB } = require("../lib/state");

const data = new SlashCommandBuilder()
  .setName("warn")
  .setDescription("Manage warnings")
  .addSubcommand((s) => s.setName("add").setDescription("Add a warning").addUserOption((o) => o.setName("user").setDescription("Member").setRequired(true)).addStringOption((o) => o.setName("reason").setDescription("Reason")))
  .addSubcommand((s) => s.setName("revoke").setDescription("Revoke one warning").addUserOption((o) => o.setName("user").setDescription("Member").setRequired(true)))
  .addSubcommand((s) => s.setName("list").setDescription("List warnings in this server").addUserOption((o) => o.setName("user").setDescription("Filter by member")));

async function execute(interaction, ctx) {
  if (!(await requirePermission(interaction, PermissionFlagsBits.ManageMessages))) return;
  const sub = interaction.options.getSubcommand();

  if (sub === "list") {
    const filterUser = interaction.options.getUser("user");
    const prefix = `${interaction.guild.id}:`;
    const entries = Object.entries(ctx.db.warnings).filter(([k, v]) => k.startsWith(prefix) && v > 0 && (!filterUser || k === `${prefix}${filterUser.id}`));
    if (!entries.length) return interaction.reply({ content: "No warnings recorded for this server. >w<", ephemeral: true });
    const lines = entries.sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => `<@${k.slice(prefix.length)}> — **${v}** warning${v === 1 ? "" : "s"}`);
    const embed = { color: 0x5865F2, title: "Warnings", description: lines.join("\n"), timestamp: new Date() };
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const user = interaction.options.getUser("user", true);
  const target = await getMember(interaction, user.id);
  if (!target) return interaction.reply({ content: "That member is not in the server.", ephemeral: true });
  const err = targetError(interaction, target);
  if (err) return interaction.reply({ content: err, ephemeral: true });
  const key = `${interaction.guild.id}:${user.id}`;

  if (sub === "revoke") {
    ctx.db.warnings[key] = Math.max(0, (ctx.db.warnings[key] || 0) - 1);
    saveDB(ctx.db);
    return interaction.reply({ content: `Warning revoked. Remaining warnings: **${ctx.db.warnings[key]}**.`, ephemeral: true });
  }

  const reason = interaction.options.getString("reason") || "No reason provided.";
  const count = await addWarning(interaction.guild.id, user.id);
  if (count === 3 && target.moderatable) await target.timeout(10 * 60 * 1000, `Warn #${count}: ${reason}`).catch(() => {});
  if (count >= 5 && target.bannable) await target.ban({ reason: `Warn #${count}: ${reason}` }).catch(() => {});
  return interaction.reply(`**${user.tag}** received warning #${count}.\nReason: ${reason} >w<`);
}

module.exports = { data, execute };

async function addWarning(db, guildId, userId) {
  const key = `${guildId}:${userId}`;
  db.warnings[key] = (db.warnings[key] || 0) + 1;
  saveDB(db);
  return db.warnings[key];
}
