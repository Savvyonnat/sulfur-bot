// commands/ytmp3.js — download a song as MP3.
const { SlashCommandBuilder } = require("discord.js");
const { AttachmentBuilder } = require("discord.js");
const music = require("../music");
const fs = require("fs");

const data = new SlashCommandBuilder()
  .setName("ytmp3")
  .setDescription("Download a song as MP3")
  .addStringOption((o) => o.setName("url").setDescription("YouTube URL or song title").setRequired(true));

async function execute(interaction, ctx) {
  const input = interaction.options.getString("url", true).trim();
  await interaction.deferReply();
  try {
    const song = await music.resolveSong(input);
    if (!song) return interaction.editReply("Couldn't find a song for that.");
    const file = await music.downloadMp3(song.url);
    const size = fs.statSync(file).size;
    if (size > 25 * 1024 * 1024) {
      try { fs.unlinkSync(file); } catch { /* ignore */ }
      return interaction.editReply("That song is too large (>25 MB) to send on Discord.");
    }
    const safe = (song.title || "song").replace(/[^\w\s-]/g, "").trim().slice(0, 60) || "song";
    return interaction.editReply({ content: `**${song.title}**`, files: [new AttachmentBuilder(file, { name: safe + ".mp3" })] });
  } catch (e) {
    console.error("ytmp3:", e.message);
    return interaction.editReply("Failed to download the song: " + String(e.message).slice(0, 150));
  }
}

module.exports = { data, execute };
