// commands/purge.js — delete recent messages.
const { SlashCommandBuilder } = require("discord.js");
const { hasPerm, NO_PERMISSION, requirePermission } = require("../lib/helpers");
const { PermissionFlagsBits } = require("discord.js");

const data = new SlashCommandBuilder()
  .setName("purge")
  .setDescription("Delete recent messages")
  .addIntegerOption((o) => o.setName("amount").setDescription("Amount").setMinValue(1).setMaxValue(100).setRequired(true))
  .addUserOption((o) => o.setName("user").setDescription("Only delete messages from this member"));

async function execute(interaction, ctx) {
  if (!(await requirePermission(interaction, PermissionFlagsBits.ManageMessages))) return;
  const amount = interaction.options.getInteger("amount", true);
  const user = interaction.options.getUser("user");
  let deleted;
  if (user) {
    const fetched = await interaction.channel.messages.fetch({ limit: 100 });
    const targets = [...fetched.values()].filter((m) => m.author.id === user.id).slice(0, amount);
    deleted = await interaction.channel.bulkDelete(targets, true);
  } else {
    deleted = await interaction.channel.bulkDelete(amount, true);
  }
  return interaction.reply({ content: `Deleted **${deleted.size}** message${deleted.size === 1 ? "" : "s"}.`, ephemeral: true });
}

module.exports = { data, execute };
