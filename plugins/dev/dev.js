const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const { devID } = require("../../config.js");
const { clearDeveloperData, allowBroadcast, denyBroadcast, broadcast } = require("../../functions/developer.js");

module.exports = {
    cooldown: 5,
    data: new SlashCommandBuilder()
        .setName('dev')
        .setDescription('Developer commands. Only accessable by the bot developer.')
        .addSubcommand(subcommand =>
            subcommand
                .setName('clear')
                .setDescription('Clears something from the bot.')
                .addStringOption(option =>
                    option
                        .setName('value')
                        .setRequired(true)
                        .setDescription('What to clear?')
                        .addChoices(
                            { name: 'Message Logs', value: 'logs' },
                            { name: 'Channel IDs', value: 'ids' },
                            { name: 'User Metadata', value: 'users' },
                            { name: 'Everything', value: 'all' },
                        )))
        .addSubcommand(subcommand =>
            subcommand
                .setName('update')
                .setDescription('Broadcast a message as the bot.')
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
                        .setDescription('Update message!')))
        .addSubcommand(subcommand =>
            subcommand
                .setName('allow')
                .setDescription('Allows a user to send broadcast messages.')
                .addStringOption(option =>
                    option
                        .setName('id')
                        .setRequired(true)
                        .setDescription('The ID of the user!'))
                .addStringOption(option =>
                    option
                        .setName('channel')
                        .setRequired(true)
                        .setDescription('Which channel to allow?')
                        .addChoices(
                            { name: 'all', value: 'all' },
                            { name: 'update', value: 'update' },
                            { name: 'test', value: 'test' },
                            { name: 'announcements', value: 'announcements' },
                        )))
        .addSubcommand(subcommand =>
            subcommand
                .setName('deny')
                .setDescription('Denies a user to send broadcast messages.')
                .addStringOption(option =>
                    option
                        .setName('id')
                        .setRequired(true)
                        .setDescription('The ID of the user!'))),
    async execute(interaction) {
        if (interaction.user.id !== devID) {
            return await interaction.reply({ content: "You don't have permission to do this.", flags: MessageFlags.Ephemeral });
        }
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        const subcommand = interaction.options.getSubcommand();
        if (subcommand === "clear") {
            await clearDeveloperData(interaction.options.getString("value", true));
            await interaction.editReply("Deleted the selected developer records.");
        } else if (subcommand === "allow") {
            const id = interaction.options.getString("id", true);
            const category = interaction.options.getString("channel", true);
            if (!await allowBroadcast(id, category)) {
                return await interaction.editReply("Invalid user ID or user has opted out.");
            }
            await interaction.editReply("The ID " + id + " has been allowed to broadcast in " + category + ".");
        } else if (subcommand === "deny") {
            await denyBroadcast(interaction.options.getString("id", true));
            await interaction.editReply("Broadcast permission removed.");
        } else if (subcommand === "update") {
            const category = interaction.options.getString("channel", true);
            const message = interaction.options.getString("message", true);
            const result = await broadcast(interaction, category, message, true);
            await interaction.editReply("Updated all servers (" + result.sent + ") under channel " + category + ". Failed: " + result.failed + ".");
        }
    }
};
