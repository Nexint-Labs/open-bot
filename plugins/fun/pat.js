const { SlashCommandBuilder, MessageFlags, EmbedBuilder } = require('discord.js');

const Sequelize = require('sequelize');
const { dmNotify } = require('../../functions/notify.js');

const { devID, embedURL, embedIconURL, footerText, infoColor } = require('../../config.js');
const { klipyKey } = require("#config/discord/api/KlipyAPI");
const { searchGif } = require("#functions/discord/api/klipy/gifs");

const sequelize = new Sequelize('database', 'user', 'password', {
	host: 'localhost',
	dialect: 'sqlite',
	logging: false,
	// SQLite only
	storage: 'database.sqlite',
});

const moderation = new Sequelize('database', 'user', 'password', {
	host: 'localhost',
	dialect: 'sqlite',
	logging: false,
	// SQLite only
	storage: 'moderation.sqlite',
});

const fundb = new Sequelize('database', 'user', 'password', {
	host: 'localhost',
	dialect: 'sqlite',
	logging: false,
	// SQLite only
	storage: 'fundb.sqlite',
});

const optOut = sequelize.define('optout', {
	author: {
		type: Sequelize.STRING,
		unique: true,
	}
});

const links = moderation.define('links', {
	channelId: {
		type: Sequelize.STRING,
		unique: true,
	},
});

const pat = fundb.define('pat', {
	userId: {
		type: Sequelize.STRING,
	},
	pattedId: {
		type: Sequelize.STRING,
	},
	value: {
		type: Sequelize.INTEGER,
	},
});

module.exports = {
	cooldown: 5,
	data: new SlashCommandBuilder()
		.setName('pat')
		.setDescription('Pat someone!')
		.addUserOption(option =>
			option
				.setName('user')
				.setRequired(true)
				.setDescription('The person to pat :P'))
		.addBooleanOption(option =>
			option
				.setName('notify')
				.setDescription('Whether or not to notify the person. Defaults to true.')),
	async execute(interaction) {
		// interaction.user is the object representing the User who ran the command
		// interaction.member is the GuildMember object, which represents the user in the specific guild
		if (klipyKey == "") {
			await interaction.reply({
				content: "The bot owner didn't set up an API key for Klipy."
			});
			return;
		}
		let optedOut = false;
		const optOutList = await optOut.findAll({ attributes: ['author'] });
		optOutList.forEach(optOutID => {
			if (optOutID.author == interaction.user.id || optOutID.author == interaction.options.getUser("user").id) {
				optedOut = true;
			}
		})
		const results = await searchGif("anime pat");

		if (!results) {
			await interaction.reply({
				content: "Could not find a GIF.",
				flags: MessageFlags.Ephemeral
			});
			return;
		}

		const url = results.shortURL;
		let findpat;
		let description = `One of you has opted out of data collection.`;
		if (!optedOut) {
			findpat = await pat.findOne({
				where: {
					userId: interaction.user.id,
					pattedId: interaction.options.getUser("user").id
				}
			});

			if (findpat === null) {
				await pat.create({
					userId: interaction.user.id,
					pattedId: interaction.options.getUser("user").id,
					value: 1
				});
				findpat = await pat.findOne({
					where: {
						userId: interaction.user.id,
						pattedId: interaction.options.getUser("user").id
					}
				});
			} else {
				findpat.value += 1;
				await findpat.save();
			}
			description = `${interaction.user.displayName} has patted ${interaction.options.getUser("user").displayName} ${findpat.value} time(s)!`;
		}
		const patEmbed = new EmbedBuilder()
			.setColor(infoColor)
			.setTitle(`${interaction.user.displayName} pats ${interaction.options.getUser("user").displayName}!`)
			.setURL(results.url)
			//.setAuthor({ name: 'Moderation Event', iconURL: embedIconURL, url: embedURL })
			.setDescription(description)
			.setThumbnail(embedURL)
			// .addFields({ name: 'This message has been deleted: ', value: `\`${msg.cleanContent}\``, inline: true })
			.setImage(url)
			.setTimestamp()
			.setFooter({ text: footerText, iconURL: embedIconURL });
		const embedMessage = await interaction.reply({
			embeds: [patEmbed], withResponse: true
		});
		let notify = interaction.options.getBoolean("notify");
		if (notify == null) {
			notify = true;
		}
		if (notify) {
			await dmNotify(interaction.options.getUser("user"), `${interaction.user.displayName} patted you in the channel ${embedMessage.resource.message.url}!`, url, results.results[0].itemurl, null, embedIconURL, footerText, infoColor);
		}
	},
};