// commands/gift.js — send a gift-style embed (accumulative coins).
const { SlashCommandBuilder } = require("discord.js");
const { EmbedBuilder } = require("discord.js");
const { saveDB } = require("../lib/state");

const data = new SlashCommandBuilder()
  .setName("gift")
  .setDescription("Send a gift-style embed")
  .addUserOption((o) => o.setName("user").setDescription("Recipient").setRequired(true))
  .addStringOption((o) => o.setName("item").setDescription("Gift item").setRequired(true))
  .addIntegerOption((o) => o.setName("quantity").setDescription("Quantity").setMinValue(1).setMaxValue(99).setRequired(true))
  .addIntegerOption((o) => o.setName("coins").setDescription("Coins per gift").setMinValue(0).setMaxValue(100000).setRequired(true));

async function execute(interaction, ctx) {
  const user = interaction.options.getUser("user", true);
  const item = interaction.options.getString("item", true);
  const quantity = interaction.options.getInteger("quantity", true);
  const coins = interaction.options.getInteger("coins", true);
  const key = `${interaction.guild.id}:${user.id}`;
  const added = quantity * coins;
  ctx.db.gifts[key] = (ctx.db.gifts[key] || 0) + added;
  saveDB(ctx.db);
  const embed = new EmbedBuilder()
    .setColor(0x5865F2)
    .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() })
    .setTitle(`Gifted ${quantity}x ${item}! (${coins} Coins)`)
    .addFields({ name: "Total Accumulative", value: `${ctx.db.gifts[key]} Coins` })
    .setDescription(`To <@${user.id}>`)
    .setTimestamp();
  return interaction.reply({ embeds: [embed] });
}

module.exports = { data, execute };
