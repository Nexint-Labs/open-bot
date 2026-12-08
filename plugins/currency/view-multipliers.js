const { SlashCommandBuilder } = require("discord.js");
const { executeItems } = require("./items.js");

module.exports = {
    cooldown: 5,
    data: new SlashCommandBuilder()
        .setName("view-multipliers")
        .setDescription("View or manage your economy items."),

    async execute(interaction) {
        await executeItems(interaction, "multipliers");
    }
};
