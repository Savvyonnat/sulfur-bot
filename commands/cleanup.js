// commands/cleanup.js — delete recent messages (owner only).
const { SlashCommandBuilder } = require("discord.js");
const { hasPerm, NO_PERMISSION, targetError } = require("../lib/helpers");

const data = new SlashCommandBuilder()
  .setName("cleanup")
  .setDescription("Delete recent messages (owner only)")
  .addIntegerOption((o) => o.setName("amount").setDescription("Amount").setMinValue(1).setMaxValue(100).setRequired(true));

async function execute(interaction, ctx) {
  if (interaction.guild.ownerId !== interaction.user.id) return interaction.reply({ content: "This command is owner-only.", ephemeral: true });
  const amount = interaction.options.getInteger("amount", true);
  const deleted = await interaction.channel.bulkDelete(amount, true);
  return interaction.reply({ content: `Deleted **${deleted.size}** recent messages.`, ephemeral: true });
}

module.exports = { data, execute };
