// Tiny shared helpers for command files. Keeps each command file lean.

async function getMember(interaction, id) {
  try {
    return await interaction.guild.members.fetch(id);
  } catch {
    return null;
  }
}

module.exports = { getMember };
