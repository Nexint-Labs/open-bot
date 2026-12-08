const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const { devID } = require("../../config.js");
const { PermissionFlagsBits } = require("discord.js");

module.exports = {
    cooldown: 5,
    data: new SlashCommandBuilder()
        .setName('send')
        .setDescription('Send messages as the bot! Only works if the developer has permission.')
        .addChannelOption(option =>
            option
                .setName('channel')
                .setRequired(true)
                .setDescription('Which Discord channel to send the message to?'))
        .addStringOption(option =>
            option
                .setName('message')
                .setRequired(true)
                .setDescription('Message!')),
    async execute(interaction) {
        if (interaction.user.id !== devID) {
            return await interaction.reply({ content: "You don't have permission to do this.", flags: MessageFlags.Ephemeral });
        }
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        const channel = interaction.options.getChannel("channel", true);
        if (!channel.guild || !channel.isTextBased() || !channel.isSendable()) {
            return await interaction.editReply("Select a sendable server channel.");
        }
        const member = await channel.guild.members.fetch(interaction.user.id).catch(() => null);
        if (!member || !channel.permissionsFor(member)?.has(PermissionFlagsBits.ManageChannels) ||
            !channel.permissionsFor(channel.guild.members.me)?.has(PermissionFlagsBits.ViewChannel | PermissionFlagsBits.SendMessages)) {
            return await interaction.editReply("You or I don't have permissions to send messages as the bot here.");
        }
        const content = interaction.options.getString("message", true);
        if (!content.trim() || content.length > 2000) {
            return await interaction.editReply("Message must fit within 2000 characters.");
        }
        await channel.send({ content, allowedMentions: { parse: [] } });
        await interaction.editReply("Sent the message to " + channel.toString() + "!");
    }
};
