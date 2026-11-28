// commands/proxy.js — run another bot's command (owner or admin).
const { SlashCommandBuilder } = require("discord.js");
const { isOwner, NO_PERMISSION, PermissionFlagsBits } = require("../lib/helpers");

const data = new SlashCommandBuilder()
  .setName("proxy")
  .setDescription("Run another bot's command (owner or admin)")
  .addUserOption((o) => o.setName("bot").setDescription("Target bot").setRequired(true))
  .addStringOption((o) => o.setName("command").setDescription("Command for the target bot to run").setRequired(true));

async function execute(interaction, ctx) {
  const callerAllowed = isOwner(interaction.member, { client: interaction.client })
    || interaction.member.permissions.has(PermissionFlagsBits.Administrator)
    || interaction.member.permissions.has(PermissionFlagsBits.ManageGuild);
  if (!callerAllowed) return interaction.reply({ content: NO_PERMISSION, ephemeral: true });
  const bot = interaction.options.getUser("bot", true);
  const command = interaction.options.getString("command", true);
  const allowed = (process.env.PROXY_BOTS || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (allowed.length && !allowed.includes(bot.id) && !allowed.includes(bot.username)) {
    return interaction.reply({ content: "That bot is not on the PROXY_BOTS list.", ephemeral: true });
  }
  await interaction.deferReply({ ephemeral: true });
  await interaction.channel.send(command);
  return interaction.editReply(`Sent \`${command}\` as Sulfuric to **${bot.username}**. >w<`).catch(() => {});
}

module.exports = { data, execute };
