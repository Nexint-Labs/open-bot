const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const actions = require("../../functions/gifCatalog.js");
const { searchGif } = require("../../functions/portableGifs.js");
const { infoColor, footerText, embedIconURL } = require("../../config.js");

const data = new SlashCommandBuilder()
    .setName("gif")
    .setDescription("Pulls a character GIF!");

for (const name of Object.keys(actions)) {
    const action = actions[name];
    data.addSubcommand(subcommand =>
        subcommand
            .setName(name)
            .setDescription(action.description)
            .addStringOption(option =>
                option
                    .setName("character")
                    .setDescription("Which character?")
                    .setRequired(true)
                    .setAutocomplete(true)
            )
    );
}

module.exports = {
    data,
    cooldown: 5,

    async autocomplete(interaction) {
        const action = actions[interaction.options.getSubcommand()];
        if (!action) {
            return await interaction.respond([]);
        }

        const focused = interaction.options.getFocused().toLowerCase().trim();
        const results = [];
        for (const id of Object.keys(action.characters)) {
            const character = action.characters[id];
            if (id.includes(focused) || character.name.toLowerCase().includes(focused)) {
                results.push({ name: character.name, value: id });
            }
            if (results.length >= 25) {
                break;
            }
        }
        await interaction.respond(results);
    },

    async execute(interaction) {
        await interaction.deferReply();

        const action = actions[interaction.options.getSubcommand()];
        const id = interaction.options.getString("character");
        if (!action || !Object.hasOwn(action.characters, id)) {
            return await interaction.editReply("Unknown character.");
        }

        const character = action.characters[id];
        const result = await searchGif(character.query);
        if (!result) {
            return await interaction.editReply("No GIF found. Check Klipy configuration.");
        }

        const message = new EmbedBuilder()
            .setTitle("Found a " + character.name + " GIF!")
            .setDescription("-# Via Klipy API.")
            .setImage(result.shortURL)
            .setURL(result.url)
            .setColor(infoColor)
            .setTimestamp()
            .setFooter({ text: footerText, iconURL: embedIconURL });
        await interaction.editReply({ embeds: [message] });
    }
};
