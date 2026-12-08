const { SlashCommandBuilder } = require("discord.js");
const { actions, executeAction } = require("../../functions/legacyActions.js");

module.exports = {
    cooldown: 5,
    data: new SlashCommandBuilder()
        .setName("action")
        .setDescription("Performs an action towards someone!")
        .addStringOption(option => {
            option.setName("action").setDescription("Which action?").setRequired(true);
            for (const name of Object.keys(actions)) {
                option.addChoices({ name, value: name });
            }
            return option;
        })
        .addUserOption(option =>
            option.setName("user").setDescription("The target user.").setRequired(true))
        .addBooleanOption(option =>
            option.setName("notify").setDescription("Notify the target user.")),

    async execute(interaction) {
        await executeAction(interaction, interaction.options.getString("action", true));
    }
};
