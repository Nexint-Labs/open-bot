const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { optOutIntChk } = require('../../functions/optOutIntChk.js');
const { workForCoins, expGain } = require('../../functions/currency.js');
const { abbrevBalance } = require('../../functions/abbrevValues.js');
const { dmNotify } = require('../../functions/notify.js');
const { jobs, choiceCount } = require('./config.js')
const { devMode, devID, devMsg, prodMultiplier, devMultiplier, embedURL, embedIconURL, footerText, infoColor } = require('../../config.js');

const Sequelize = require('sequelize');

const sequelize = new Sequelize('database', 'user', 'password', {
	host: 'localhost',
	dialect: 'sqlite',
	logging: false,
	// SQLite only
	storage: 'database.sqlite',
});

const currency = new Sequelize('database', 'user', 'password', {
	host: 'localhost',
	dialect: 'sqlite',
	logging: false,
	// SQLite only
	storage: 'currency.sqlite',
});

module.exports = {
	cooldown: 30,
	data: new SlashCommandBuilder()
		.setName('work')
		.setDescription('Work to gain money for the balance system. Cooldown of 30 seconds.'),
	async execute(interaction) {
		// interaction.user is the object representing the User who ran the command
		// interaction.member is the GuildMember object, which represents the user in the specific guild
		const embedMessage = await interaction.deferReply({
			withResponse: true,
		});
		let guildMember = interaction.user;
		let value = await optOutIntChk(guildMember);
		if (value == -1) {
			await interaction.editReply({
				content: "This person is opted out. Balance commands will not work.",
				flags: MessageFlags.Ephemeral
			});
			return;
		}
		const result = await workForCoins(guildMember);
        if (result.error) {
            let message = "You do not have a job. Please apply for one with /apply!";
            if (result.error === "expired") {
                message = "You have been fired. Please apply for a new job with /apply!";
            }
            await interaction.editReply({ content: message });
            return;
        }
        const { balanceUser, workUser, raise } = result;
        let addedCoins = result.addedCoins;

        addedCoins = await abbrevBalance(addedCoins);
		let newCoinAmt = await abbrevBalance(balanceUser.value);
		let msg = `You decided to work at your job and got ${addedCoins.displayValue} coins.\n\nYour updated balance: ${newCoinAmt.displayValue} coins.`;
		if (raise !== 0) {
			msg += `\n\nYou got a raise from working so hard! Your salary has been multiplied by ${jobs[workUser.jobId].promoAmount}x.`
		}
		let level = await expGain(guildMember);
		if (level > 0) {
			msg += `\n\nYou gained an additional level! Your level is now ${level}`;
		}
		if (devMode) {
			msg += "\n-# " + devMsg;
		}
		await interaction.editReply({
			content: msg,
			withResponse: true,
		});

		if (raise !== 0) {
			await dmNotify(guildMember, `You have been promoted at your job in the channel ${embedMessage.resource.message.url}!\nNew Salary: ${(await abbrevBalance(workUser.wage)).displayValue} coins.`, null, null, embedURL, embedIconURL, footerText, infoColor);
		}
	},
};