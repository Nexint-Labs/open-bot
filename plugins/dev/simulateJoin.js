const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const { devID } = require("../../config.js");
const { sendMemberMessage } = require("../../functions/localAutomod.js");

module.exports = {
    cooldown: 5,
    data: new SlashCommandBuilder()
        .setName('simjoin')
        .setDescription('Simulates a join message. Bot owner only.'),
    async execute(interaction) {
        if (interaction.user.id !== devID || !interaction.inCachedGuild()) {
            return await interaction.reply({ content: "You don't have permission to do this, or this is not a server.", flags: MessageFlags.Ephemeral });
        }
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        await sendMemberMessage(interaction.member, "join");
        await interaction.editReply("Simulated a join message.");
    }
};
