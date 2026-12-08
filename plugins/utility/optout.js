const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { log } = require('@nexint/lumina/core/log.mjs');

const Sequelize = require('sequelize');

const sequelize = new Sequelize('database', 'user', 'password', {
    host: 'localhost',
    dialect: 'sqlite',
    logging: false,
    // SQLite only
    storage: 'database.sqlite',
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

const hugs = fundb.define('hugs', {
    userId: {
        type: Sequelize.STRING,
    },
    huggedId: {
        type: Sequelize.STRING,
    },
    value: {
        type: Sequelize.INTEGER,
    },
});

const kiss = fundb.define('kiss', {
    userId: {
        type: Sequelize.STRING,
    },
    kissedId: {
        type: Sequelize.STRING,
    },
    value: {
        type: Sequelize.INTEGER,
    },
});

const hello = fundb.define('hello', {
    userId: {
        type: Sequelize.STRING,
    },
    helloId: {
        type: Sequelize.STRING,
    },
    value: {
        type: Sequelize.INTEGER,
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

const boop = fundb.define('boop', {
    userId: {
        type: Sequelize.STRING,
    },
    boopId: {
        type: Sequelize.STRING,
    },
    value: {
        type: Sequelize.INTEGER,
    },
});


module.exports = {
    cooldown: 5,
    data: new SlashCommandBuilder()
        .setName('opt-out')
        .setDescription('Opt out from data collection. Disables certain features and anonymizes all future data.'),
    async execute(interaction) {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        const userId = interaction.user.id;

        // Mark first, so new commands see the opt-out immediately.
        await optOut.sync();
        await optOut.findOrCreate({ where: { author: userId } });

        try {
            await fundb.sync();
            await fundb.transaction({ type: Sequelize.Transaction.TYPES.IMMEDIATE }, async transaction => {
                const models = [
                    { model: hugs, field: "huggedId" },
                    { model: kiss, field: "kissedId" },
                    { model: hello, field: "helloId" },
                    { model: pat, field: "pattedId" },
                    { model: boop, field: "boopId" }
                ];

                for (const entry of models) {
                    const where = {};
                    where[entry.field] = userId;
                    await entry.model.destroy({ where: { userId }, transaction });
                    await entry.model.destroy({ where, transaction });
                }
            });

            await require("../../functions/currency.js").deleteCurrencyData(userId);
            await require("../../functions/legacyActions.js").deleteActions(userId);
            await require("../../functions/marriage.js").deleteMarriageData(userId);
            await require("../../functions/developer.js").deleteDeveloperData(userId);
        } catch (error) {
            console.error("Opt-out cleanup failed:", error);
            await interaction.editReply("You are opted out, but some stored records could not be removed. Run /opt-out again to retry.");
            return;
        }

        await interaction.editReply("Opted out from data collection! - Note that your ID is still stored to opt you out.\n\n-# Certain services will not work for you. Moderation functions and notification settings in this bot still require your username and / or ID.");
        log.info(interaction.user.id + " has opted out.");
    }
};
