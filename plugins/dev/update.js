const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const { devID } = require("../../config.js");
const { canBroadcast, broadcast } = require("../../functions/developer.js");

module.exports = {
    cooldown: 5,
    data: new SlashCommandBuilder()
        .setName('broadcast')
        .setDescription('Broadcast messages!')
        .addStringOption(option =>
            option
                .setName('channel')
                .setRequired(true)
                .setDescription('Which channel to broadcast the update?')
                .addChoices(
                    { name: 'update', value: 'update' },
                    { name: 'test', value: 'test' },
                    { name: 'announcements', value: 'announcements' },
                ))
        .addStringOption(option =>
            option
                .setName('message')
                .setRequired(true)
                .setDescription('Broadcast message!')),
    async execute(interaction) {
        const category = interaction.options.getString("channel", true);
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        if (!await canBroadcast(interaction.user, category)) {
            return await interaction.editReply("You don't have permission to do this.");
        }
        const result = await broadcast(interaction, category, interaction.options.getString("message", true), false);
        await interaction.editReply("Updated all servers (" + result.sent + ") under channel " + category + ". Failed: " + result.failed + ".");
    }
};
