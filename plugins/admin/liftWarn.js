
const { InteractionContextType, PermissionFlagsBits, SlashCommandBuilder, MessageFlags } = require('discord.js');
const { checkPerms } = require('../../functions/permissionCheck.js');
const { replyContainer } = require("../../functions/portableReply.js");
const { containerMaker } = require('../../functions/portableModeration.js');
const { moderateContainer } = require('../../functions/portableModeration.js');
const { queryModerationCases, liftModerationCase } = require('../../functions/portableModeration.js');
const { getUsername } = require('../../functions/getUsername.js');

module.exports = {
    module: "mod",

    helpMenu: [
        `- /liftwarn: Lifts a warning.`
    ],

    cooldown: 5,
    data: new SlashCommandBuilder()
        .setName('liftwarn')
        .setDescription('Delete warnings for a user, and shifts cases around!')
        .addUserOption(option =>
            option
                .setName('user')
                .setRequired(true)
                .setDescription('The user to delete a warn from.'))
        .addIntegerOption(option =>
            option
                .setName('case')
                .setRequired(true)
                .setDescription('Which case to remove?'))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .setContexts(InteractionContextType.Guild),
    async execute(interaction) {
        await interaction.deferReply();
        const targetUser = interaction.options.getUser("user", true);
        const caseId = interaction.options.getInteger("case", true);
        const targetMember =
            interaction.options.getMember("user") ??
            await interaction.guild.members.fetch(targetUser.id).catch(() => null);
        const reason = "Warning lifted by a moderator."; else {
            reason = interaction.options.getString('reason');
        }

        const perms = await checkPerms(interaction, "warn", targetUser, targetMember);
        if (perms.error) {
            await replyContainer(interaction, "Warns", [perms.desc], "warn");
            return;
        }

        // Verify that this case belongs to the selected user.
        const query = await queryModerationCases(interaction, targetUser.id, "warn");

        if (query.error) {
            await replyContainer(interaction, "Error", [query.desc], "warn");
            return;
        }

        const warning = query.cases.find(
            item => item.caseId === caseId
        );

        if (!warning) {
            await replyContainer(interaction, "Error", [`Warning case #${caseId} does not belong to ${getUsername(targetUser)}.`], "warn");
            return;
        }

        if (warning.liftedAt !== null) {
            await replyContainer(interaction, "Error", [`Warning case #${caseId} has already been lifted.`], "warn");
            return;
        }

        // Lift the warning.
        const result = await liftModerationCase(interaction, caseId);

        if (result.error) {
            await replyContainer(interaction, "Lift Warn", [`An error happened while trying to lift a warn for ${getUsername(targetUser)}.\nCase ID: #${caseId}\nError: ${result.desc}`], "warn");
            return;
        } else {
            await replyContainer(interaction, "Lift Warn", [`Lifted warning for user: ${getUsername(targetUser)}\nCase ID: #${caseId}.`], "info");
        }

        const container = await containerMaker(interaction, reason, "liftwarn");
        try {
            await targetUser.send({
                embeds: [container]
            });
        } catch (error) {
            await moderateContainer(interaction.client, interaction.guild.id, "info", `I tried lifting a warning for ${getUsername(targetUser)}, but I could not DM them!`);
        }

        await moderateContainer(interaction.client, interaction.guild.id, "liftwarn", `${reason}.`, null, interaction.user, targetUser, caseId);
    },
};
