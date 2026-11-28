// commands/rps.js — rock paper scissors.
const { SlashCommandBuilder } = require("discord.js");

const data = new SlashCommandBuilder()
  .setName("rps")
  .setDescription("Rock paper scissors")
  .addStringOption((o) => o.setName("choice").setDescription("Your choice").setRequired(true).addChoices({ name: "Rock", value: "rock" }, { name: "Paper", value: "paper" }, { name: "Scissors", value: "scissors" }));

async function execute(interaction, ctx) {
  const choice = interaction.options.getString("choice", true);
  const bot = ["rock", "paper", "scissors"][Math.floor(Math.random() * 3)];
  const emoji = { rock: "🪨", paper: "📄", scissors: "✂️" };
  let result;
  if (choice === bot) result = "It's a tie!";
  else if ((choice === "rock" && bot === "scissors") || (choice === "paper" && bot === "rock") || (choice === "scissors" && bot === "paper")) result = "You win!";
  else result = "I win!";
  return interaction.reply(`You: ${emoji[choice]} ${choice}\nMe: ${emoji[bot]} ${bot}\n**${result}** >w<`);
}

module.exports = { data, execute };
