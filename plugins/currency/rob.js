const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { optOutIntChk } = require('../../functions/optOutIntChk.js');
const { robUser, expGain } = require('../../functions/currency.js');
const { abbrevBalance } = require('../../functions/abbrevValues.js');
const { dmNotify } = require('../../functions/notify.js');
const { embedURL, embedIconURL, footerText, infoColor, devMode, devID, devMsg } = require('../../config.js');

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

module.exports = {
	cooldown: 30,
	data: new SlashCommandBuilder()
		.setName('steal')
		.setDescription('Steal someone\'s coins. Costs 100 coins to attempt to steal.')
		.addUserOption(option =>
			option
				.setName('user')
				.setRequired(true)
				.setDescription('The person to steal from.')),
	async execute(interaction) {
		// interaction.user is the object representing the User who ran the command
		// interaction.member is the GuildMember object, which represents the user in the specific guild
		let guildMember = interaction.options.getUser("user");
		await interaction.deferReply();
		if (guildMember.id == interaction.user.id) {
			await interaction.editReply({
				content: "You can't steal from yourself.",
				flags: MessageFlags.Ephemeral
			});
			return;
		}
		let value = await optOutIntChk(guildMember);
		if (value == -1) {
			await interaction.editReply({
				content: "This person is opted out. Balance commands will not work.",
				flags: MessageFlags.Ephemeral
			});
			return;
		}
		value = await optOutIntChk(interaction.user);
		if (value == -1) {
			await interaction.editReply({
				content: "You are opted out. Balance commands will not work.",
				flags: MessageFlags.Ephemeral
			});
			return;
		}
		const robbery = await robUser(interaction.user, guildMember, 100, true);
        if (robbery.error) {
            await interaction.editReply({ content: robbery.error });
            return;
        }

        const { balanceUser, balanceRobbed, addedCoins, rng } = robbery;
        await interaction.editReply({ content: `Robbing ${guildMember.displayName}...` });
        await delay(1000);

        let msg;
        if (rng < 0.5) {
            msg = `You tried stealing from ${guildMember.displayName}, but failed. They will be notified of your attempt.`;
        } else if (rng < 0.9) {
            msg = `You stole from ${guildMember.displayName} and made ${(await abbrevBalance(addedCoins)).displayValue} coins.\nYour new balance: ${(await abbrevBalance(balanceUser.value)).displayValue} coins.`;
        } else {
            msg = `You stole ALL OF ${guildMember.displayName} COINS LOL and made ${(await abbrevBalance(addedCoins)).displayValue} coins.\nYour new balance: ${(await abbrevBalance(balanceUser.value)).displayValue} coins.`;
        }

        let level = await expGain(interaction.user);
		if (level > 0) {
			msg += `\n\nYou gained an additional level! Your level is now ${level}`;
		}
		if (devMode) {
			msg += "\n-# " + devMsg;
		}
		msg += "\n-# Legal disclaimer: **I do not endorse actual crimes.**";
		const response = await interaction.editReply({
			content: msg,
			withReply: true
		});
		let coins = await abbrevBalance(addedCoins);
		let result;
		if (coins.value == 0) {
			result = await dmNotify(guildMember, `${interaction.user.displayName} tried robbing you in the channel ${response.url}, but failed.\nYour new balance: ${(await abbrevBalance(balanceRobbed.value)).displayValue} coins.`, null, null, embedURL, embedIconURL, footerText, infoColor);
		} else {
			result = await dmNotify(guildMember, `${interaction.user.displayName} has robbed you of ${coins.displayValue} coins in the channel ${response.url}.\nYour new balance: ${(await abbrevBalance(balanceRobbed.value)).displayValue} coins.`, null, null, embedURL, embedIconURL, footerText, infoColor);
		}
		if (result !== 0 && result?.code !== 50007) {
            console.error("Robbery notification failed:", result);
        }
	},
};