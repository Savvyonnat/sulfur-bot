// commands/photo2gif.js — turn an image into a (static) GIF.
const { SlashCommandBuilder } = require("discord.js");
const { Jimp } = require("jimp");
const { AttachmentBuilder } = require("discord.js");
const { GifEncoder } = require("gif-encoder");

const data = new SlashCommandBuilder()
  .setName("photo2gif")
  .setDescription("Turn an image into a GIF")
  .addAttachmentOption((o) => o.setName("photo").setDescription("Image").setRequired(true));

async function execute(interaction, ctx) {
  await interaction.deferReply();
  const a = interaction.options.getAttachment("photo", true);
  if (a.size > 10 * 1024 * 1024) return interaction.editReply("The image must be 10 MB or smaller.");
  const r = await fetch(a.url);
  if (!r.ok) return interaction.editReply("Failed to fetch the image from Discord.");
  const gif = await photoToGif(Buffer.from(await r.arrayBuffer()));
  return interaction.editReply({ content: "GIF created >w<", files: [new AttachmentBuilder(gif, { name: "Sulfuric.gif" })] });
}

// A plain, static GIF: one frame, no animation.
function photoToGif(buffer) {
  return new Promise(async (resolve, reject) => {
    const source = await Jimp.read(buffer);
    const max = 480;
    const scale = Math.min(1, max / source.bitmap.width, max / source.bitmap.height);
    const w = Math.max(1, Math.round(source.bitmap.width * scale));
    const h = Math.max(1, Math.round(source.bitmap.height * scale));
    source.resize({ w, h });

    const enc = new GifEncoder(w, h);
    const chunks = [];
    enc.on("data", (c) => chunks.push(Buffer.from(c)));
    enc.on("end", () => resolve(Buffer.concat(chunks)));
    enc.on("error", reject);
    enc.setRepeat(0);
    enc.setDelay(1000);
    enc.setQuality(10);
    enc.writeHeader();
    enc.addFrame(source.bitmap.data);
    enc.finish();
  });
}

module.exports = { data, execute };
