// commands/help.js — list all commands.
const { SlashCommandBuilder } = require("discord.js");
const { EmbedBuilder } = require("discord.js");

const data = new SlashCommandBuilder().setName("help").setDescription("List all commands");

async function execute(interaction, ctx) {
  const embed = new EmbedBuilder()
    .setColor(0x5865F2)
    .setTitle("Sulfuric Help >w<")
    .setDescription("Here is everything I can do.")
    .addFields(
      { name: "Moderation", value: "`/ban` `/kick` `/timeout` `/warn add|revoke|list` `/purge` `/cleanup` `/automod` `/security`" },
      { name: "Roles and channels", value: "`/role add|remove` `/nickname` `/slowmode` `/lock` `/unlock` `/say`" },
      { name: "Utilities", value: "`/ping` `/serverinfo` `/userinfo` `/membercount` `/avatar` `/invite` `/weather` `/photo2gif` `/uwuify` `/ytmp3`" },
      { name: "AI", value: "`/ai` — chat\n`/remember` `/forget` `/memories` — Sulfuric remembers things about you" },
      { name: "Music", value: "`!play <song>` `/play` — play in voice\n`!skip` `/skip` — skip\n`!stop` `/stop` — stop\n`!list` `/list` — queue\n`/afkvc enabled:<true|false>` — keep Sulfuric in voice (AFK mode)\n`/vclist` — who is in voice, and for how long" },
      { name: "Admin", value: "`/proxy bot: command:` — run another bot's command (owner or admin)" },
      { name: "Fun", value: "`/gift` `/poll` `/giveaway` `/remind` `/afk` `/coinflip` `/dice` `/8ball` `/rps` `/joke` `/fact`" },
      { name: "Actions", value: "`/hug` `/pat` `/boop` `/bap` `/bite` `/kiss` `/meow` `/poke` `/carry` `/hamburger` `/jumpscare` `/defenestrate` `/gnaw` `/arrest` `/blowup` `/murder`" },
      { name: "Info", value: "`/help` `/about`" }
    )
    .setFooter({ text: "Sulfuric 5.0 | made with >w<" })
    .setTimestamp();
  return interaction.reply({ embeds: [embed] });
}

module.exports = { data, execute };
