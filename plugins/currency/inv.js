const { SlashCommandBuilder } = require("discord.js");
const { executeItems } = require("./items.js");

module.exports = {
    cooldown: 5,
    data: new SlashCommandBuilder()
        .setName("inv")
        .setDescription("View or manage your economy items.")
        .addIntegerOption(option =>
            option.setName("page").setDescription("Page number.").setMinValue(1)),

    async execute(interaction) {
        await executeItems(interaction, "inventory");
    }
};
