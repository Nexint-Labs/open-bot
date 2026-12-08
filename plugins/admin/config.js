const { setUpdates } = require("../../functions/developer.js");
const { InteractionContextType, SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require("discord.js");
const { setChannel, setWord, setMemberMessage } = require("../../functions/legacyModeration.js");

module.exports = {
    cooldown: 5,
    data: new SlashCommandBuilder()
        .setName('config')
        .setDescription('Configuration commands. Only accessable to server admins.')
        .addSubcommand(subcommand =>
            subcommand
                .setName('updates')
                .setDescription('Enables / disables updates from the bot owner to this channel.')
                .addStringOption(option =>
                    option
                        .setName('value')
                        .setRequired(true)
                        .setDescription('Choose to enable or disable updates here.')
                        .addChoices(
                            { name: 'Enable', value: 'enable' },
                            { name: 'Disable', value: 'disable' },
                        ))
                .addStringOption(option =>
                    option
                        .setName('channel')
                        .setRequired(true)
                        .setDescription('Which channel?')
                        .addChoices(
                            { name: 'update', value: 'update' },
                            { name: 'test', value: 'test' },
                            { name: 'announcements', value: 'announcements' },
                        )))
        .addSubcommand(subcommand =>
            subcommand
                .setName('blacklist')
                .setDescription('Configure the channel wide blacklist!')
                .addStringOption(option =>
                    option
                        .setName('value')
                        .setRequired(true)
                        .setDescription('Allow or disallow the blacklisted word / phrase in this channel.')
                        .addChoices(
                            { name: 'Allow', value: 'enable' },
                            { name: 'Disallow', value: 'disable' },
                        ))
                .addStringOption(option =>
                    option
                        .setName('strict')
                        .setRequired(true)
                        .setDescription('Strict or lenient?')
                        .addChoices(
                            { name: 'Strict', value: 'true' },
                            { name: 'Lenient', value: 'false' },
                        ))
                .addStringOption(option =>
                    option
                        .setName('word')
                        .setRequired(false)
                        .setDescription('Word or phrase to blacklist. Putting nothing here allows everything or disallows nothing.')
                ))
        .addSubcommand(subcommand =>
            subcommand
                .setName('links')
                .setDescription('Enable or disable links in this channel.')
                .addStringOption(option =>
                    option
                        .setName('value')
                        .setRequired(true)
                        .setDescription('Enable or disable links?')
                        .addChoices(
                            { name: 'Enable', value: 'enable' },
                            { name: 'Disable', value: 'disable' },
                        )))
        .addSubcommand(subcommand =>
            subcommand
                .setName('invites')
                .setDescription('Enable or disable invite links in this channel.')
                .addStringOption(option =>
                    option
                        .setName('value')
                        .setRequired(true)
                        .setDescription('Enable or disable invites?')
                        .addChoices(
                            { name: 'Enable', value: 'enable' },
                            { name: 'Disable', value: 'disable' },
                        )))
        .addSubcommand(subcommand =>
            subcommand
                .setName('logging')
                .setDescription('Enable or disable logging functionality for the entire server in this channel.')
                .addStringOption(option =>
                    option
                        .setName('value')
                        .setRequired(true)
                        .setDescription('Enable or disable logging?')
                        .addChoices(
                            { name: 'Enable', value: 'enable' },
                            { name: 'Disable', value: 'disable' },
                        )))
        .addSubcommand(subcommand =>
            subcommand
                .setName('modlog')
                .setDescription('Enable or disable moderator logging functionality in this channel.')
                .addStringOption(option =>
                    option
                        .setName('value')
                        .setRequired(true)
                        .setDescription('Enable or disable logging?')
                        .addChoices(
                            { name: 'Enable', value: 'enable' },
                            { name: 'Disable', value: 'disable' },
                        )))
        .addSubcommand(subcommand =>
            subcommand
                .setName('join')
                .setDescription('Enable or disable join logging functionality in this channel.')
                .addStringOption(option =>
                    option
                        .setName('value')
                        .setRequired(true)
                        .setDescription('Enable or disable join logging?')
                        .addChoices(
                            { name: 'Enable', value: 'enable' },
                            { name: 'Disable', value: 'disable' },
                        ))
                .addStringOption(option =>
                    option
                        .setName('message')
                        .setRequired(true)
                        .setDescription('Join message? ${user} is the user, ${server} is name of server.')))
        .addSubcommand(subcommand =>
            subcommand
                .setName('leave')
                .setDescription('Enable or disable leave logging functionality in this channel.')
                .addStringOption(option =>
                    option
                        .setName('value')
                        .setRequired(true)
                        .setDescription('Enable or disable leave logging?')
                        .addChoices(
                            { name: 'Enable', value: 'enable' },
                            { name: 'Disable', value: 'disable' },
                        ))
                .addStringOption(option =>
                    option
                        .setName('message')
                        .setRequired(true)
                        .setDescription('Leave message? ${user} is the user, ${server} is name of server.')))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .setContexts(InteractionContextType.Guild),
    async execute(interaction) {
        if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
            return await interaction.reply({ content: "You do not have permission.", flags: MessageFlags.Ephemeral });
        }
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        const name = interaction.options.getSubcommand();
        const enabled = interaction.options.getString("value") === "enable";
        const channelId = interaction.channelId;

        if (name === "updates") {
            if (!interaction.channel?.isSendable() || !interaction.appPermissions?.has(PermissionFlagsBits.ViewChannel | PermissionFlagsBits.SendMessages)) {
                return await interaction.editReply("I cannot send updates in this channel.");
            }
            await setUpdates(channelId, interaction.options.getString("channel", true), enabled);
        } else if (name === "blacklist") {
            const word = interaction.options.getString("word")?.trim().toLowerCase();
            const strict = interaction.options.getString("strict") === "true";
            if (!enabled && !word) {
                return await interaction.editReply("Specify a word or phrase to block.");
            }
            await setWord(channelId, word, strict, !enabled);
        } else if (name === "links" || name === "invites") {
            await setChannel(name, channelId, !enabled);
        } else if (name === "logging" || name === "modlog") {
            await setChannel(name, channelId, enabled);
        } else if (name === "join" || name === "leave") {
            await setMemberMessage(name, interaction.guildId, channelId, interaction.options.getString("message"), enabled);
        }

        await interaction.editReply("Configuration updated.");
    }
};
