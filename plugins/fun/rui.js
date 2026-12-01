const { SlashCommandBuilder, MessageFlags, EmbedBuilder } = require('discord.js');

const Sequelize = require('sequelize');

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


const links = moderation.define('links', {
	channelId: {
		type: Sequelize.STRING,
		unique: true,
	},
});

module.exports = {
	cooldown: 5,
	data: new SlashCommandBuilder()
		.setName('rui')
		.setDescription('Find a Kamishiro Rui gif using Tenor\'s API!'),
	async execute(interaction) {
		// interaction.user is the object representing the User who ran the command
		// interaction.member is the GuildMember object, which represents the user in the specific guild
		if (klipyKey == "") {
			await interaction.reply({
				content: "The bot owner didn't set up an API key for Klipy."
			});
			return;
		}
		const results = await searchGif("Kamishiro Rui Project Sekai");

		if (!results) {
			await interaction.reply({
				content: "Could not find a GIF.",
				flags: MessageFlags.Ephemeral
			});
			return;
		}

		const url = results.shortURL;
		let description = `-# Uses Tenor's API.`;
		const helloEmbed = new EmbedBuilder()
			.setColor(infoColor)
			.setTitle(`Rui gif found!`)
			.setURL(results.url)
			//.setAuthor({ name: 'Moderation Event', iconURL: embedIconURL, url: embedURL })
			.setDescription(description)
			.setThumbnail(embedURL)
			// .addFields({ name: 'This message has been deleted: ', value: `\`${msg.cleanContent}\``, inline: true })
			.setImage(url)
			.setTimestamp()
			.setFooter({ text: footerText, iconURL: embedIconURL });
		await interaction.reply({
			embeds: [helloEmbed],
			content: "-# This is a silly command, and will be toggleable shortly."
		});
	},
};