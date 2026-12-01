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
		.setName('randomgif')
		.setDescription('Find a gif using Tenor\'s API!')
		.addStringOption(option =>
			option.setName('category')
				.setDescription('The gif to find.')
				.setRequired(true)
				.addChoices(
					{ name: 'Teto', value: 'kasane teto' },
					{ name: 'Rui', value: 'kamishiro rui' },
					{ name: 'PJSK', value: 'project sekai' },
					{ name: 'Skill Issue', value: 'skill issue' },
				)),
	async execute(interaction) {
		// interaction.user is the object representing the User who ran the command
		// interaction.member is the GuildMember object, which represents the user in the specific guild
		if (klipyKey == "") {
			await interaction.reply({
				content: "The bot owner didn't set up an API key for Klipy."
			});
			return;
		}
		const link = await links.findAll({});
		let linkCheck = false;
		link.forEach(async links => {
			if (links.channelId == interaction.channel.id) {
				linkCheck = true;
			}
		})
		if (linkCheck) {
			await interaction.reply({
				content: "Links are blocked in this channel.",
				flags: MessageFlags.Ephemeral
			});
			return;
		}
		const results = await searchGif(interaction.options.getString("category"));

		if (!results) {
			await interaction.reply({
				content: "Could not find a GIF.",
				flags: MessageFlags.Ephemeral
			});
			return;
		}

		const url = results.shortURL;
		let description = `-# Uses Klipy's API.`;
		let name;
		switch(interaction.options.getString("category")){
			case "kasane teto":
				name = "Teto gif found!"
				break;
			case "kamishiro rui":
				name = "Rui gif found!"
				break;
			default:
				name = "Gif found!"
		}
		const helloEmbed = new EmbedBuilder()
			.setColor(infoColor)
			.setTitle(name)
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
		});
	},
};