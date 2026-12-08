const { Sequelize, DataTypes, Transaction } = require("sequelize");
const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { searchGif } = require("./portableGifs.js");
const { optOutIntChk } = require("./optOutIntChk.js");
const { dmNotify } = require("./notify.js");
const { embedURL, embedIconURL, footerText, infoColor } = require("../config.js");

const fundb = new Sequelize({
    dialect: "sqlite",
    storage: "fundb.sqlite",
    logging: false
});

const action = fundb.define("action", {
    userId: DataTypes.STRING,
    actionId: DataTypes.STRING,
    type: DataTypes.STRING,
    value: DataTypes.INTEGER
});

const actions = {
    poke: "anime poke",
    boop: "anime poke",
    hug: "anime hug",
    pat: "anime pat",
    kill: "anime murder kill",
    punch: "anime punch",
    kick: "anime kick",
    wave: "anime wave",
    bonk: "anime bonk",
    cuddle: "anime cuddle",
    squeeze: "anime squeeze"
};

const executeAction = async function (interaction, type) {
    const user = interaction.user;
    const target = interaction.options.getUser("user", true);
    await interaction.deferReply();

    if (!Object.hasOwn(actions, type)) {
        return await interaction.editReply("Unknown action.");
    }
    if (type === "kill" && user.id === target.id) {
        return await interaction.editReply("You cannot use this action on yourself.");
    }

    const results = await searchGif(actions[type]);
    if (!results) {
        return await interaction.editReply("Could not find a GIF.");
    }

    let description = "One of you has opted out of data collection.";
    if (await optOutIntChk(user) !== -1 && await optOutIntChk(target) !== -1) {
        await action.sync();
        const count = await fundb.transaction({ type: Transaction.TYPES.IMMEDIATE }, async transaction => {
            const [row] = await action.findOrCreate({
                where: { userId: user.id, actionId: target.id, type },
                defaults: { value: 0 },
                transaction
            });
            await row.increment("value", { by: 1, transaction });
            await row.reload({ transaction });
            return row.value;
        });
        description = user.displayName + " has " + type + "'d " + target.displayName + " " + count + " time(s)!";
    }

    const embed = new EmbedBuilder()
        .setColor(infoColor)
        .setTitle(user.displayName + " " + type + "s " + target.displayName)
        .setDescription(description + "\n-# Via Klipy API.")
        .setURL(results.url)
        .setImage(results.shortURL)
        .setTimestamp()
        .setFooter({ text: footerText, iconURL: embedIconURL });

    if (embedURL) {
        embed.setThumbnail(embedURL);
    }
    const message = await interaction.editReply({ embeds: [embed], allowedMentions: { parse: [] } });

    if (interaction.options.getBoolean("notify") && !target.bot) {
        try {
            await dmNotify(target, user.displayName + " " + type + "'d you in " + message.url + "!", results.shortURL, results.url, embedURL, embedIconURL, footerText, infoColor);
        } catch (error) {
            console.error("Action notification failed", error);
        }
    }
};

const createAction = function (type) {
    return {
        cooldown: 5,
        data: new SlashCommandBuilder()
            .setName(type)
            .setDescription("Perform an action towards someone!")
            .addUserOption(option =>
                option.setName("user").setDescription("The target user.").setRequired(true))
            .addBooleanOption(option =>
                option.setName("notify").setDescription("Notify the target user.")),
        async execute(interaction) {
            await executeAction(interaction, type);
        }
    };
};

const deleteActions = async function (userId) {
    await action.sync();
    await action.destroy({ where: { userId } });
    await action.destroy({ where: { actionId: userId } });
};

module.exports = { actions, executeAction, createAction, deleteActions };
