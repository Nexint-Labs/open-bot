const { InteractionContextType, SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require("discord.js");
const { setChannel } = require("../../functions/legacyModeration.js");

module.exports = {
    cooldown: 5,
    data: new SlashCommandBuilder()
        .setName('bypass')
        .setDescription('Moderation bypass commands. Only accessable to server admins.')
        .addSubcommand(subcommand =>
            subcommand
                .setName('logging')
                .setDescription('Enable or disable the logging bypass in this channel.')
                .addStringOption(option =>
                    option
                        .setName('value')
                        .setRequired(true)
                        .setDescription('Enable or disable logging?')
                        .addChoices(
                            { name: 'Enable', value: 'enable' },
                            { name: 'Disable', value: 'disable' },
                        )))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
		.setContexts(InteractionContextType.Guild),
    async execute(interaction) {
        if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
            return await interaction.reply({ content: "You do not have permission.", flags: MessageFlags.Ephemeral });
        }
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        const enabled = interaction.options.getString("value") === "enable";
        await setChannel("bypasslogs", interaction.channelId, enabled);
        if (enabled) {
            await interaction.editReply("Logging and modlog are now bypassed in this channel.");
        } else {
            await interaction.editReply("Logging now operates normally here.");
        }
    }
};
