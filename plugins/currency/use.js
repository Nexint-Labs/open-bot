const { SlashCommandBuilder } = require("discord.js");
const { executeItems } = require("./items.js");

module.exports = {
    cooldown: 5,
    data: new SlashCommandBuilder()
        .setName("use")
        .setDescription("View or manage your economy items.")
        .addIntegerOption(option =>
            option.setName("id").setDescription("Item ID.").setRequired(true).setMinValue(0))
        .addIntegerOption(option =>
            option.setName("qty").setDescription("Quantity.").setMinValue(1)),

    async execute(interaction) {
        await executeItems(interaction, "use");
    }
};
