const { Sequelize, DataTypes, Op, Transaction } = require("sequelize");
const { PermissionFlagsBits } = require("discord.js");
const { optOutIntChk } = require("./optOutIntChk.js");
const { devID } = require("../config.js");

const devdb = new Sequelize({
    dialect: "sqlite",
    storage: "devdb.sqlite",
    logging: false
});

const chatLog = devdb.define("chatLog", {
    channelId: DataTypes.STRING,
    content: DataTypes.TEXT,
    author: DataTypes.STRING
});

const users = devdb.define("users", {
    author: { type: DataTypes.STRING, unique: true },
    allowedChannel: DataTypes.STRING
});

const updates = devdb.define("updates", {
    channelId: DataTypes.STRING,
    channel: DataTypes.STRING,
    type: DataTypes.STRING
});

let ready;

const init = async function () {
    if (!ready) {
        ready = devdb.sync().catch(error => {
            ready = null;
            throw error;
        });
    }
    await ready;
};

const setUpdates = async function (channelId, category, enabled) {
    await init();
    const where = { channelId, channel: category, type: "channel" };
    if (enabled) {
        await updates.findOrCreate({ where });
    } else {
        await updates.destroy({ where });
    }
};

const allowBroadcast = async function (id, category) {
    if (!/^\d{17,20}$/.test(id) || await optOutIntChk({ id }) === -1) {
        return false;
    }
    await init();
    // The original users table has a unique author constraint.
    await devdb.transaction({ type: Transaction.TYPES.IMMEDIATE }, async transaction => {
        const row = await users.findOne({ where: { author: id }, transaction });
        if (row) {
            await row.update({ allowedChannel: category }, { transaction });
        } else {
            await users.create({ author: id, allowedChannel: category }, { transaction });
        }
    });
    return true;
};

const denyBroadcast = async function (id) {
    await init();
    return await users.destroy({ where: { author: id } });
};

const canBroadcast = async function (user, category) {
    if (user.id === devID) {
        return true;
    }
    if (await optOutIntChk(user) === -1) {
        return false;
    }
    await init();
    const row = await users.findOne({
        where: { author: user.id, allowedChannel: { [Op.in]: [category, "all"] } }
    });
    return Boolean(row);
};

const broadcast = async function (interaction, category, message, ownerUpdate) {
    if (!await canBroadcast(interaction.user, category)) {
        throw new Error("Broadcast permission denied.");
    }
    if (ownerUpdate && interaction.user.id !== devID) {
        throw new Error("Developer permission required.");
    }
    await init();

    let content = message.replace(/\\n/g, "\n");
    if (!ownerUpdate) {
        content = "This message is from: " + interaction.user.username + "\n\n" + content;
    }
    if (!content.trim() || content.length > 2000) {
        throw new Error("Broadcast must fit within 2000 characters.");
    }

    const rows = await updates.findAll({ where: { channel: category, type: "channel" } });
    const seen = Object.create(null);
    let sent = 0;
    let failed = 0;

    for (const row of rows) {
        if (seen[row.channelId]) {
            continue;
        }
        seen[row.channelId] = true;

        try {
            const channel = await interaction.client.channels.fetch(row.channelId);
            if (!channel?.guild || !channel.isTextBased() || !channel.isSendable()) {
                failed++;
                continue;
            }
            const permissions = channel.permissionsFor(channel.guild.members.me);
            if (!permissions?.has(PermissionFlagsBits.ViewChannel | PermissionFlagsBits.SendMessages)) {
                failed++;
                continue;
            }
            await channel.send({ content, allowedMentions: { parse: [] } });
            sent++;
        } catch (error) {
            failed++;
            console.error("Broadcast failed:", row.channelId, error.message);
        }
    }

    if (await optOutIntChk(interaction.user) !== -1) {
        try {
            await chatLog.create({
                channelId: interaction.channelId,
                content: interaction.user.username + " : " + message,
                author: interaction.user.id
            });
        } catch (error) {
            console.error("Broadcast logging failed:", error.message);
        }
    }
    return { sent, failed };
};

const deleteDeveloperData = async function (userId) {
    await init();
    await devdb.transaction({ type: Transaction.TYPES.IMMEDIATE }, async transaction => {
        await chatLog.destroy({ where: { author: userId }, transaction });
        await users.destroy({ where: { author: userId }, transaction });
    });
};

const clearDeveloperData = async function (value) {
    await init();
    await devdb.transaction({ type: Transaction.TYPES.IMMEDIATE }, async transaction => {
        if (value === "logs" || value === "all") {
            await chatLog.destroy({ where: {}, transaction });
        }
        if (value === "ids" || value === "all") {
            await updates.destroy({ where: {}, transaction });
        }
        if (value === "users" || value === "all") {
            await users.destroy({ where: {}, transaction });
        }
    });
};

module.exports = {
    setUpdates,
    allowBroadcast,
    denyBroadcast,
    canBroadcast,
    broadcast,
    clearDeveloperData,
    deleteDeveloperData
};
