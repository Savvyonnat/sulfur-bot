// Shared helpers for Sulfuric commands.
// Pure utilities used by both index.js and the command files in commands/.
// No discord.js listeners live here.

const { PermissionFlagsBits } = require("discord.js");

const NO_PERMISSION = "You do not have permission to use this command. >w<";

// Command -> permission required (used by most moderation commands).
const MOD_PERMISSIONS = {
  ban: PermissionFlagsBits.BanMembers,
  kick: PermissionFlagsBits.KickMembers,
  timeout: PermissionFlagsBits.ModerateMembers,
  warn: PermissionFlagsBits.ManageMessages,
  purge: PermissionFlagsBits.ManageMessages,
  cleanup: PermissionFlagsBits.ManageGuild,
  automod: PermissionFlagsBits.ManageGuild,
  security: PermissionFlagsBits.ManageGuild,
  say: PermissionFlagsBits.ManageMessages
};

function isAdmin(member) {
  return !!member?.permissions?.has(PermissionFlagsBits.Administrator);
}

function isMod(member) {
  return isAdmin(member) || !!member?.permissions?.has(PermissionFlagsBits.ManageGuild);
}

function hasPerm(member, perm) {
  return isAdmin(member) || !!member?.permissions?.has(perm);
}

// True for the OWNER_ID in .env, or the application owner.
function isOwner(member, { client }) {
  if (!member) return false;
  if (process.env.OWNER_ID && member.id === process.env.OWNER_ID) return true;
  const owner = client?.application?.owner;
  return !!owner && owner.id === member.id;
}

/** Lowest-common-denominator permission pre-check for a moderation command. */
async function requirePermission(interaction, perm) {
  if (hasPerm(interaction.member, perm)) return true;
  await interaction.reply({ content: NO_PERMISSION, ephemeral: true }).catch(() => {});
  return false;
}

/**
 * Build the "who is in voice, and for how long" reply.
 *   vcJoins -> the voice-join Map exported by index.js (guild:userId -> epoch)
 *   music   -> the music.js module (for afk() info)
 */
function buildVcList(guild, channel, vcJoins, music) {
  const members = [...channel.members.values()];
  const lines = members.map((m) => {
    const since = vcJoins.get(`${guild.id}:${m.id}`);
    const dur = since ? formatDuration(Date.now() - since) : "since restart";
    const flags = [m.voice?.mute ? "muted" : null, m.voice?.deaf ? "deaf" : null].filter(Boolean).join(", ");
    return `- **${m.user.tag}**${flags ? ` (${flags})` : ""} - ${dur}`;
  });
  const afk = music?.afkInfo?.(guild);
  const afkLine = afk ? `\nAFK mode: **ON** for ${formatDuration(Date.now() - afk.since)}` : "";
  const header = `**${channel.name}** - ${members.length} member${members.length === 1 ? "" : "s"} in voice`;
  return `${header}${afkLine}\n${lines.length ? lines.join("\n") : "Nobody is here."}`;
}

function formatDuration(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60), sec = s % 60;
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${m}m`;
  if (m) return `${m}m ${sec}s`;
  return `${sec}s`;
}

/** Human-readable process uptime (used by /about). */
function uptime() {
  const s = Math.floor(process.uptime());
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return `${d}d ${h}h ${m}m`;
}

function targetError(interaction, target, { client } = {}) {
  if (client == null) client = interaction.client;
  if (!target) return "That member is not in the server.";
  if (target.id === interaction.user.id) return "You cannot do this to yourself.";
  if (target.id === client?.user?.id) return "Please do not moderate Sulfuric >w<";
  const authorHighest = interaction.member?.roles?.highest;
  if (!authorHighest) return "Could not determine your role position. Try again.";
  const targetHighest = target.roles?.highest;
  if (!targetHighest) return "Could not read that member's roles. Try again.";
  const meHighest = interaction.guild.members.me?.roles?.highest;
  if (interaction.guild.ownerId !== interaction.user.id && targetHighest.position >= authorHighest.position) {
    return "The target's highest role is equal to or higher than yours.";
  }
  if (meHighest && targetHighest.position >= meHighest.position) {
    return "Sulfuric's highest role must be higher than the target's role.";
  }
  return null;
}

module.exports = {
  NO_PERMISSION,
  MOD_PERMISSIONS,
  isAdmin,
  isMod,
  hasPerm,
  isOwner,
  requirePermission,
  buildVcList,
  formatDuration,
  targetError,
};
