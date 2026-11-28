// Sulfuric — Discord bot
// Entry point. Everything command-related is split into commands/ as
// { data (SlashCommandBuilder), execute(interaction, ctx) } modules that are
// loaded automatically. Shared utilities live in lib/.

require("dotenv").config();

const { Client, GatewayIntentBits, ActivityType, Routes, REST } = require("discord.js");
const { loadCommands } = require("./commands/registry");
const { db, saveDB, vcJoins, aiHistory, aiCooldowns, AI_COOLDOWN_MS, cooldownLeft } = require("./lib/state");
const { detectToxic } = require("./automod");
const { askAI, providerName } = require("./ai");

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;

if (!DISCORD_TOKEN) {
  console.error("Missing DISCORD_TOKEN in .env — copy .env.example to .env and fill it in.");
  process.exit(1);
}

const ACTIVITY_NAME = process.env.ACTIVITY_NAME || process.env.STREAM_NAME || "Sulfuric Online >w<";
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildVoiceStates] });

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

client.on("voiceStateUpdate", (oldState, newState) => {
  const before = oldState.channelId;
  const after = newState.channelId;
  if (before === after) return;
  const key = `${newState.guild.id}:${newState.id}`;
  if (after) vcJoins.set(key, Date.now());
  else vcJoins.delete(key);
});

client.on("guildMemberAdd", async (member) => {
  if (db.security[member.guild.id] === false) return; // security off
  try {
    const key = `${member.guild.id}:${member.id}`;
    const joinCount = (db.joins[key] || 0) + 1;
    db.joins[key] = joinCount;
    saveDB(db);

    const accountAgeMs = Date.now() - member.user.createdAt.getTime();
    const freshAccount = accountAgeMs < 24 * 60 * 60 * 1000;

    if (joinCount >= 5 && member.bannable) {
      await member.ban({ reason: `Sulfuric anti-raid: repeated join #${joinCount}` });
      return;
    }
    if (joinCount >= 2 && member.moderatable) {
      await member.timeout(Math.min(joinCount * 10 * 60 * 1000, 28 * 24 * 60 * 60 * 1000), `Sulfuric anti-raid join #${joinCount}`);
    } else if (joinCount === 1 && freshAccount && member.moderatable) {
      await member.timeout(10 * 60 * 1000, "Sulfuric anti-raid: newly created account");
    }
  } catch (e) {
    console.error("guildMemberAdd:", e);
  }
});

client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild) return;

  // 1) AutoMod: remove toxic messages + warn/escalate.
  if (db.automod[message.guild.id] !== false) {
    const result = detectToxic(message.content);
    if (result.toxic) {
      await message.delete().catch(() => {});
      const data = applyAutoWarning(message);
      const langs = [...new Set((result.matches || []).map((m) => m.lang))].filter((l) => l !== "xx");
      const langText = langs.length ? ` (${langs.join(", ")})` : "";
      const notice = await message.channel.send(`Sulfuric AutoMod: ${message.author} your message was removed for toxic language${langText}. Warning #${data.count} recorded; ${data.action}. >w<`).catch(() => null);
      if (notice) setTimeout(() => notice.delete().catch(() => {}), 8000);
      return;
    }
  }

  // 2) Lightweight memory capture: "remember ..."
  const capture = message.content.match(/(?:^|\s)(?:please\s+)?(?:remember|ingat|note that)\s+(.{3,120})$/i);
  if (capture) {
    const res = memoryRemember(db, message.guild.id, message.author.id, capture[1].replace(/[.!]+$/, ""));
    if (res.ok) saveDB(db);
  }

  // 3) AFK notifications
  if (message.mentions.users.size) {
    for (const [, mentioned] of message.mentions.users) {
      if (mentioned.bot) continue;
      const afk = db.afk[`${message.guild.id}:${mentioned.id}`];
      if (afk) {
        await message.channel.send(`${mentioned} is AFK: ${afk.message || "no reason given"}`).catch(() => {});
      }
    }
  }

  // 4) Prefix music commands
  const prefix = message.content.match(/^!(play|skip|stop|list|ytmp3|afkvc|vclist)\b\s*([\s\S]*)$/i);
  if (prefix) {
    const cmd = prefix[1].toLowerCase();
    const arg = (prefix[2] || "").trim();
    if (cmd === "afkvc") {
      if (/^(off|stop|mati)$/i.test(arg)) return message.channel.send(musicAfkStop(message.guild)).catch(() => {});
      return message.channel.send(await musicAfkStart(message.guild, message.member?.voice?.channel || null)).catch(() => {});
    }
    if (cmd === "vclist") {
      const channel = message.member?.voice?.channel || null;
      if (!channel) return message.channel.send("Join a voice channel first, or use `/vclist`.").catch(() => {});
      return message.channel.send(buildVcListMessage(message.guild, channel)).catch(() => {});
    }
    if (cmd === "play") {
      if (!arg) return message.channel.send("Usage: `!play <song name>`").catch(() => {});
      return message.channel.send(await musicPlay(message.guild, message.member, arg)).catch(() => {});
    }
    if (cmd === "skip") return message.channel.send(musicSkip(message.guild)).catch(() => {});
    if (cmd === "stop") return message.channel.send(musicStop(message.guild)).catch(() => {});
    if (cmd === "list") return message.channel.send(musicList(message.guild)).catch(() => {});
    if (cmd === "ytmp3") {
      if (!arg) return message.channel.send("Usage: `!ytmp3 <url or title>`").catch(() => {});
      try {
        const song = await musicResolveSong(arg);
        if (!song) return message.channel.send("Couldn't find a song for that.").catch(() => {});
        const file = await musicDownloadMp3(song.url);
        if (fs.statSync(file).size > 25 * 1024 * 1024) {
          try { fs.unlinkSync(file); } catch { /* ignore */ }
          return message.channel.send("That song is too large (>25 MB).").catch(() => {});
        }
        const safe = (song.title || "song").replace(/[^\w\s-]/g, "").trim().slice(0, 60) || "song";
        return message.channel.send({ content: `**${song.title}**`, files: [new AttachmentBuilder(file, { name: safe + ".mp3" })] }).catch(() => {});
      } catch (e) {
        return message.channel.send("Failed to download the song: " + String(e.message).slice(0, 150)).catch(() => {});
      }
    }
  }
});

// AI via @mention / reply (long-lived per-user conversation).
client.on("messageCreate", async (message) => {
  const mentioned = message.mentions.users.has(client.user.id);
  if (!mentioned) return;

  let replyToBot = false;
  let replyContext = "";
  if (message.reference?.messageId) {
    const ref = await message.channel.messages.fetch(message.reference.messageId).catch(() => null);
    if (ref) {
      replyToBot = ref.author.id === client.user.id;
      replyContext = (ref.content || ref.embeds?.[0]?.description || "").trim();
    }
  }
  if (!replyToBot) return;

  const prompt = message.content.replace(new RegExp(`<@!?${client.user.id}>`, "g"), "").trim();
  if (!prompt) return message.reply("mrrp? you called me? >w<").catch(() => {});

  const fullPrompt = replyContext
    ? `The user is replying to my earlier message: "${replyContext.slice(0, 500)}"\nThe user's reply: ${prompt}`
    : prompt;

  const key = `${message.guild.id}:${message.author.id}`;
  const wait = cooldownLeft(key);
  if (wait) return message.reply(`AI lagi sibuk, coba lagi dalam ${wait} detik. >w<`).catch(() => {});

  const history = aiHistory.get(key) || [];
  try {
    await message.channel.sendTyping();
    const text = await askAI(fullPrompt, history);
    history.push({ role: "user", content: fullPrompt }, { role: "assistant", content: text });
    aiHistory.set(key, history.slice(-8));
    await message.reply(text);
  } catch (e) {
    console.error("AI:", e.message);
    const busy = /FREE_LIMIT|rate limit|HTTP (402|429|5\d\d)/i.test(e.message);
    await message.reply(busy ? "AI provider-nya sedang sibuk (limit penggunaan). Coba lagi sebentar. >w<" : "My AI could not answer right now. Please try again in a moment. >w<").catch(() => {});
  }
});

client.on("interactionCreate", async (i) => {
  if (!i.isChatInputCommand()) return;
  const cmd = commands.find((c) => c.data.name === i.commandName);
  if (!cmd) return;
  try {
    await cmd.execute(i, { db, client });
  } catch (e) {
    console.error("Command error:", e);
    if (i.deferred || i.replied) await i.editReply("Something went wrong while running that command. >w<").catch(() => {});
    else await i.reply({ content: "Something went wrong while running that command. >w<", ephemeral: true }).catch(() => {});
  }
});

client.on("error", (e) => console.error("Discord client error:", e));
process.on("unhandledRejection", (e) => console.error("Unhandled rejection:", e));
process.on("uncaughtException", (e) => console.error("Uncaught exception:", e));

// ---------------------------------------------------------------------------
// Shared helpers (used by messageCreate prefix handlers + some command files)
// ---------------------------------------------------------------------------

const NO_PERMISSION = "You do not have permission to use this command. >w<";
const { PermissionFlagsBits } = require("discord.js");

function isAdmin(member) { return !!member?.permissions?.has(PermissionFlagsBits.Administrator); }
function isMod(member) { return isAdmin(member) || !!member?.permissions?.has(PermissionFlagsBits.ManageGuild); }
function hasPerm(member, perm) { return isMod(member) || !!member?.permissions?.has(perm); }
function isOwner(member) {
  if (!member) return false;
  if (process.env.OWNER_ID && member.id === process.env.OWNER_ID) return true;
  const owner = client.application?.owner;
  return !!owner && owner.id === member.id;
}
const MOD_PERMISSIONS = {
  ban: PermissionFlagsBits.BanMembers,
  kick: PermissionFlagsBits.KickMembers,
  timeout: PermissionFlagsBits.ModerateMembers,
  warn: PermissionFlagsBits.ManageMessages,
  purge: PermissionFlagsBits.ManageMessages,
  cleanup: PermissionFlagsBits.ManageGuild,
  automod: PermissionFlagsBits.ManageGuild,
  security: PermissionFlagsBits.ManageGuild,
  say: PermissionFlagsBits.ManageMessages,
  giveaway: PermissionFlagsBits.ManageGuild
};

async function requirePermission(i, perm) {
  if (hasPerm(i.member, perm)) return true;
  await i.reply({ content: NO_PERMISSION, ephemeral: true }).catch(() => {});
  return false;
}

function targetError(i, target) {
  if (!target) return "That member is not in the server.";
  if (target.id === i.user.id) return "You cannot do this to yourself.";
  if (target.id === client.user.id) return "Please do not moderate Sulfuric >w<";
  const authorHighest = i.member?.roles?.highest;
  if (!authorHighest) return "Could not determine your role position. Try again.";
  const targetHighest = target.roles?.highest;
  if (!targetHighest) return "Could not read that member's roles. Try again.";
  const meHighest = i.guild.members.me?.roles?.highest;
  if (i.guild.ownerId !== i.user.id && targetHighest.position >= authorHighest.position) return "The target's highest role is equal to or higher than yours.";
  if (meHighest && targetHighest.position >= meHighest.position) return "Sulfuric's highest role must be higher than the target's role.";
  return null;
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

function buildVcListMessage(guild, channel) {
  const members = [...channel.members.values()];
  const lines = members.map((m) => {
    const since = vcJoins.get(`${guild.id}:${m.id}`);
    const dur = since ? formatDuration(Date.now() - since) : "since restart";
    const flags = [m.voice?.mute ? "muted" : null, m.voice?.deaf ? "deaf" : null].filter(Boolean).join(", ");
    return `- **${m.user.tag}**${flags ? ` (${flags})` : ""} - ${dur}`;
  });
  const afk = musicAfkInfo(guild);
  const afkLine = afk ? `\nAFK mode: **ON** for ${formatDuration(Date.now() - afk.since)}` : "";
  const header = `**${channel.name}** - ${members.length} member${members.length === 1 ? "" : "s"} in voice`;
  return `${header}${afkLine}\n${lines.length ? lines.join("\n") : "Nobody is here."}`;
}

// ---------------------------------------------------------------------------
// Music dispatcher
// ---------------------------------------------------------------------------
const music = require("./music");

function musicPlay(guild, member, arg) { return music.play(guild, member, arg); }
function musicSkip(guild) { return music.skip(guild); }
function musicStop(guild) { return music.stop(guild); }
function musicList(guild) { return music.list(guild); }
function musicResolveSong(input) { return music.resolveSong(input); }
function musicDownloadMp3(url) { return music.downloadMp3(url); }
function musicAfkStart(guild, channel) { return music.afkStart(guild, channel); }
function musicAfkStop(guild) { return music.afkStop(guild); }
function musicAfkInfo(guild) { return music.afkInfo(guild); }

// ---------------------------------------------------------------------------
// AutoMod escalation
// ---------------------------------------------------------------------------
async function applyAutoWarning(message) {
  const count = await addWarning(message.guild.id, message.author.id);
  let action = "warning recorded";
  const member = message.member;
  if (count === 3 && member?.moderatable) {
    await member.timeout(10 * 60 * 1000, "Sulfuric AutoMod: repeated toxic messages").catch(() => {});
    action = "10 minute timeout added";
  } else if (count >= 5 && member?.bannable) {
    await member.ban({ reason: "Sulfuric AutoMod: repeated toxic messages" }).catch(() => {});
    action = "member banned after repeated warnings";
  }
  return { count, action };
}

async function addWarning(guildId, userId) {
  const key = `${guildId}:${userId}`;
  db.warnings[key] = (db.warnings[key] || 0) + 1;
  saveDB(db);
  return db.warnings[key];
}

// ---------------------------------------------------------------------------
// Memory capture helper (duplicated here so message files can call it)
// ---------------------------------------------------------------------------
const memory = require("./memory");
function memoryRemember(db, guildId, userId, fact) {
  return memory.remember(db, guildId, userId, fact);
}

const fs = require("fs");
const path = require("path");
const { AttachmentBuilder } = require("discord.js");
const { Jimp } = require("jimp");
const GifEncoder = require("gif-encoder");

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------
const commands = loadCommands();

client.on("clientReady", async () => {
  console.log(`Logged in as ${client.user.tag}`);

  client.user.setPresence({ activities: [{ name: ACTIVITY_NAME, type: ActivityType.Playing }], status: "online" });

  // Seed voice-join times so /vclist works immediately.
  for (const guild of client.guilds.cache.values()) {
    for (const [id, state] of guild.voiceStates.cache) {
      if (state.channelId && !vcJoins.has(`${guild.id}:${id}`)) vcJoins.set(`${guild.id}:${id}`, Date.now());
    }
  }

  try {
    if (!CLIENT_ID) throw new Error("CLIENT_ID is not set in .env");
    const rest = new REST({ version: "10" }).setToken(DISCORD_TOKEN);
    const body = commands.map((c) => c.data);
    if (GUILD_ID) {
      await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body });
      console.log(`Slash commands registered on guild ${GUILD_ID}`);
    } else {
      await rest.put(Routes.applicationCommands(CLIENT_ID), { body });
      console.log("Slash commands registered globally (may take up to 1 hour to propagate)");
    }
  } catch (e) {
    console.error("Failed to register slash commands:", e.message);
  }
});

client.on("error", (e) => console.error("Discord client error:", e));
process.on("unhandledRejection", (e) => console.error("Unhandled rejection:", e));
process.on("uncaughtException", (e) => console.error("Uncaught exception:", e));
client.login(DISCORD_TOKEN).catch((e) => {
  console.error("Failed to log in to Discord:", e.message);
  process.exit(1);
});
