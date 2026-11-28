// commands/giveaway.js — start a reaction giveaway.
const { SlashCommandBuilder } = require("discord.js");
const { EmbedBuilder } = require("discord.js");
const { GIVEAWAY_REACTION } = require("../lib/helpers");

const data = new SlashCommandBuilder()
  .setName("giveaway")
  .setDescription("Start a reaction giveaway")
  .addIntegerOption((o) => o.setName("minutes").setDescription("Duration in minutes").setMinValue(1).setMaxValue(1440).setRequired(true))
  .addStringOption((o) => o.setName("prize").setDescription("Prize").setRequired(true));

async function execute(interaction, ctx) {
  const minutes = interaction.options.getInteger("minutes", true);
  const prize = interaction.options.getString("prize", true);
  const ms = minutes * 60 * 1000;
  const embed = new EmbedBuilder()
    .setColor(0xFFD700)
    .setTitle("Giveaway")
    .setDescription(`**Prize:** ${prize}\nReact with ${GIVEAWAY_REACTION} to enter.\nEnds <t:${Math.floor((Date.now() + ms) / 1000)}:R>`)
    .setFooter({ text: `Hosted by ${interaction.user.tag}` })
    .setTimestamp();
  const msg = await interaction.reply({ embeds: [embed], fetchReply: true });
  await msg.react(GIVEAWAY_REACTION).catch(() => {});

  setTimeout(async () => {
    try {
      const fresh = await interaction.channel.messages.fetch(msg.id);
      const reaction = fresh.reactions.cache.get(GIVEAWAY_REACTION);
      const users = reaction ? await reaction.users.fetch() : null;
      const entries = users ? users.filter((u) => !u.bot).first(100) : [];
      if (!entries.length) {
        return interaction.channel.send(`The giveaway for **${prize}** ended with no entries. >w<`).catch(() => {});
      }
      const winner = entries[Math.floor(Math.random() * entries.length)];
      await interaction.channel.send(`${GIVEAWAY_REACTION} Giveaway ended! ${winner} won **${prize}**! Congrats >w<`).catch(() => {});
    } catch (e) {
      console.error("Giveaway draw:", e);
    }
  }, ms);
}

module.exports = { data, execute };
