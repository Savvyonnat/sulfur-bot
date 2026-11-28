// commands/weather.js — accurate current weather for any city.
const { SlashCommandBuilder } = require("discord.js");
const { EmbedBuilder } = require("discord.js");
const { getWeather } = require("../lib/weather");

const data = new SlashCommandBuilder()
  .setName("weather")
  .setDescription("Get accurate current weather")
  .addStringOption((o) => o.setName("city").setDescription("City name (default: your location)"));

async function execute(interaction, ctx) {
  await interaction.deferReply();
  const result = await getWeather(interaction.options.getString("city"));
  if (result.error) return interaction.editReply(result.error);
  const embed = new EmbedBuilder()
    .setColor(result.isDay ? 0x5865F2 : 0x1b2838)
    .setTitle(`Weather in ${result.location}`)
    .addFields(
      { name: "Condition", value: result.condition, inline: true },
      { name: "Temperature", value: `${result.temperature}\u00B0C`, inline: true },
      { name: "Feels like", value: `${result.feelsLike}\u00B0C`, inline: true },
      { name: "Humidity", value: `${result.humidity}%`, inline: true },
      { name: "Wind", value: `${result.wind} km/h`, inline: true },
      { name: "Precipitation", value: `${result.precipitation} mm`, inline: true }
    )
    .setFooter({ text: "Data: Open-Meteo" })
    .setTimestamp();
  if (typeof result.max === "number" && typeof result.min === "number") {
    embed.setDescription(`Today's high **${result.max}\u00B0C** / low **${result.min}\u00B0C**`);
  }
  return interaction.editReply({ embeds: [embed] });
}

module.exports = { data, execute };
