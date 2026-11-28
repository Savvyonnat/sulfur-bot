// commands/avatar.js — view an avatar.
const { SlashCommandBuilder } = require("discord.js");

const data = new SlashCommandBuilder()
  .setName("avatar")
  .setDescription("View an avatar")
  .addUserOption((o) => o.setName("user").setDescription("User"));

async function execute(interaction, ctx) {
  const user = interaction.options.getUser("user") || interaction.user;
  return interaction.reply(`Avatar for **${user.tag}**\n${user.displayAvatarURL({ size: 1024, extension: "png" })}`);
}

module.exports = { data, execute };
