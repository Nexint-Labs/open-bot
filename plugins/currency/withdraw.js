const { SlashCommandBuilder, MessageFlags, ButtonBuilder, ButtonStyle, ActionRowBuilder } = require('discord.js');
const { optOutIntChk } = require('../../functions/optOutIntChk.js');
const { moveBankBalance } = require('../../functions/currency.js');
const { abbrevBalance } = require('../../functions/abbrevValues.js');
const { dmNotify } = require('../../functions/notify.js');
const { embedURL, embedIconURL, footerText, infoColor, devMode, devID, devMsg } = require('../../config.js');

module.exports = {
	cooldown: 5,
	data: new SlashCommandBuilder()
		.setName('withdraw')
		.setDescription('Withdraw a specific amount from the bank.')
		.addIntegerOption(option =>
			option
				.setName('coins')
				.setDescription('The coin amount to transfer.'))
		.addIntegerOption(option =>
			option
				.setName('zeros')
				.setDescription('The amount of zeroes behind.'))
		.addStringOption(option =>
			option
				.setName('all')
				.setDescription('Withdraw all coins?')
				.addChoices(
					{ name: 'True', value: 'true' },
				)),
	async execute(interaction) {
		// interaction.user is the object representing the User who ran the command
		// interaction.member is the GuildMember object, which represents the user in the specific guild
		let value = await optOutIntChk(interaction.user);
		await interaction.deferReply();
		if (value == -1) {
			await interaction.editReply({
				content: "You are opted out. Balance commands will not work.",
				flags: MessageFlags.Ephemeral
			});
			return;
		}
		const result = await moveBankBalance(
            interaction.user,
            "withdraw",
            interaction.options.getInteger("coins"),
            interaction.options.getInteger("zeros"),
            interaction.options.getString("all") === "true"
        );
        if (result.error) {
            await interaction.editReply({ content: result.error });
            return;
        }
        const { userBalance, bankBalance } = result;
        let transfer = result.transfer;
        transfer = await abbrevBalance(transfer);
		let msg = `Withdrew ${transfer.displayValue} coins from the bank.\n\nNew balance: ${(await abbrevBalance(userBalance.value)).displayValue} coins.\nNew bank balance: ${(await abbrevBalance(bankBalance.value)).displayValue} coins.`;
		if (devMode) {
			msg += "\n-# " + devMsg;
		}
		await interaction.editReply({
			content: msg
		});
	},
};