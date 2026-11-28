// commands/ping.js — check latency.
const { SlashCommandBuilder } = require("discord.js");

const data = new SlashCommandBuilder().setName("ping").setDescription("Check latency");

async function execute(interaction, ctx) {
  return interaction.reply(`Pong. API latency: **${interaction.client.ws.ping}ms** >w<`);
}

module.exports = { data, execute };
