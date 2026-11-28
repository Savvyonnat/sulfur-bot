// commands/remind.js — set a personal reminder.
const { SlashCommandBuilder } = require("discord.js");

const data = new SlashCommandBuilder()
  .setName("remind")
  .setDescription("Set a personal reminder")
  .addIntegerOption((o) => o.setName("minutes").setDescription("Minutes from now").setMinValue(1).setMaxValue(1440).setRequired(true))
  .addStringOption((o) => o.setName("message").setDescription("Reminder message").setRequired(true));

async function execute(interaction, ctx) {
  const minutes = interaction.options.getInteger("minutes", true);
  const text = interaction.options.getString("message", true);
  const ms = minutes * 60 * 1000;
  await interaction.reply({ content: `Reminder set for **${minutes} minute${minutes === 1 ? "" : "s"}** from now. >w<`, ephemeral: true });
  setTimeout(() => {
    interaction.user.send(`Reminder >w< ${text}`).catch(() => interaction.channel?.send(`<@${interaction.user.id}> reminder: ${text}`).catch(() => {}));
  }, ms);
}

module.exports = { data, execute };
