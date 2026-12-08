const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { optOutIntChk } = require('../../functions/optOutIntChk.js');
const { balanceCheck, expGain, transferAmount, settleGame } = require('../../functions/currency.js');
const { abbrevBalance } = require('../../functions/abbrevValues.js');
const { devMode, devID, devMsg, prodMultiplier, devMultiplier } = require('../../config.js');

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

module.exports = {
	cooldown: 30,
	data: new SlashCommandBuilder()
		.setName('coinflip')
		.setDescription('Coinflip (with REALLY terrible odds).')
		.addIntegerOption(option =>
			option
				.setName('coins')
				.setDescription('The coin amount.'))
		.addIntegerOption(option =>
			option
				.setName('zeros')
				.setDescription('The amount of zeroes behind.'))
		.addStringOption(option =>
			option
				.setName('all')
				.setDescription('Coinflip all coins?')
				.addChoices(
					{ name: 'True', value: 'true' },
				)),
	async execute(interaction) {
		// interaction.user is the object representing the User who ran the command
		// interaction.member is the GuildMember object, which represents the user in the specific guild
		let guildMember = interaction.user;
		await interaction.deferReply();
		let value = await optOutIntChk(guildMember);
		if (value == -1) {
			await interaction.editReply({
				content: "This person is opted out. Balance checks will not work.",
				flags: MessageFlags.Ephemeral
			});
			return;
		}
		let balanceUser = await balanceCheck(guildMember);
		let addedCoins = transferAmount(
            interaction.options.getInteger("coins"),
            interaction.options.getInteger("zeros"),
            interaction.options.getString("all") === "true",
            balanceUser.value
        );
        if (!Number.isFinite(addedCoins)) {
            addedCoins = 0;
        }
		let rng = Math.random();
		if (addedCoins <= 0) {
			await interaction.editReply({
				content: "Coin value must be positive.",
				flags: MessageFlags.Ephemeral
			});
			return;
		}
		if (addedCoins > balanceUser.value) {
			await interaction.editReply({
				content: "You have insufficient funds to perform this action.",
				flags: MessageFlags.Ephemeral
			});
			return;
		}

		const stake = addedCoins;
		// coinflip logic
		if (rng < 0.5) {
			addedCoins = addedCoins * -1
		}
		const settlement = await settleGame(guildMember, stake, addedCoins);
        if (settlement.error) {
            await interaction.editReply({ content: settlement.error });
            return;
        }
        balanceUser = settlement.account;

		// artificial delay to make it look interesting
		await interaction.editReply({
			content: `Coinflipping ${(await abbrevBalance(Math.abs(addedCoins))).displayValue} coins.`
		});
		await delay(1000);
		await interaction.editReply({
			content: `Coinflipping ${(await abbrevBalance(Math.abs(addedCoins))).displayValue} coins..`
		});
		await delay(1000);
		await interaction.editReply({
			content: `Coinflipping ${(await abbrevBalance(Math.abs(addedCoins))).displayValue} coins...`
		});
		await delay(1000);
		addedCoins = await abbrevBalance(addedCoins);
		let newCoinAmt = await abbrevBalance(balanceUser.value);
		let msg = `You decided to coinflip ${addedCoins.displayValue} coins, and made it back.\n\nYour updated balance: ${newCoinAmt.displayValue} coins.`
		if (addedCoins.value < 0) {
			msg = `You decided to coinflip ${(await abbrevBalance(addedCoins.value * -1)).displayValue} coins, but lost it all.\n\nYour updated balance: ${newCoinAmt.displayValue} coins.`
		}
		let level = await expGain(guildMember);
		if(level > 0){
			msg += `\n\nYou gained an additional level! Your level is now ${level}`;
		}
		if (devMode) {
			msg += "\n-# " + devMsg;
		}
		msg += "\n-# Legal disclaimer: **I do not endorse underage gambling. Coinflip responsibly.**";
		await interaction.editReply({
			content: msg
		});
	},
};