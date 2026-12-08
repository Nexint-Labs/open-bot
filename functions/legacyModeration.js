const { Sequelize, DataTypes, Op, Transaction } = require("sequelize");
const { optOutIntChk } = require("./optOutIntChk.js");

const moderation = new Sequelize({
    dialect: "sqlite",
    storage: "moderation.sqlite",
    logging: false
});

const channels = {};
for (const name of ["links", "invites", "logging", "modlog", "bypasslogs"]) {
    channels[name] = moderation.define(name, {
        channelId: { type: DataTypes.STRING, unique: true }
    });
}

const blacklist = moderation.define("blacklist", {
    channelId: DataTypes.STRING,
    word: DataTypes.STRING,
    strict: DataTypes.BOOLEAN
});

const memberMessages = {};
for (const name of ["join", "leave"]) {
    memberMessages[name] = moderation.define(name, {
        channelId: { type: DataTypes.STRING, unique: true },
        joinMsg: DataTypes.STRING,
        serverId: DataTypes.STRING
    });
}

let ready;
const init = async function () {
    if (!ready) {
        ready = moderation.sync().catch(error => {
            ready = null;
            throw error;
        });
    }
    await ready;
};

const setChannel = async function (name, channelId, enabled) {
    await init();
    const model = channels[name];
    if (!model) {
        throw new Error("Unknown channel configuration.");
    }
    if (enabled) {
        await model.findOrCreate({ where: { channelId } });
    } else {
        await model.destroy({ where: { channelId } });
    }
};

const setWord = async function (channelId, word, strict, blocked) {
    await init();
    await moderation.transaction({ type: Transaction.TYPES.IMMEDIATE }, async transaction => {
        if (!word) {
            if (!blocked) {
                await blacklist.destroy({ where: { channelId }, transaction });
            }
            return;
        }
        const where = { channelId, word, strict };
        if (blocked) {
            await blacklist.findOrCreate({ where, transaction });
        } else {
            await blacklist.destroy({ where, transaction });
        }
    });
};

const setMemberMessage = async function (name, guildId, channelId, message, enabled) {
    await init();
    const model = memberMessages[name];
    if (enabled) {
        await model.upsert({ channelId, serverId: guildId, joinMsg: message });
    } else {
        await model.destroy({ where: { channelId, serverId: guildId } });
    }
};

const channelIds = function (msg) {
    const ids = [msg.channelId];
    if (msg.channel.isThread() && msg.channel.parentId) {
        ids.push(msg.channel.parentId);
    }
    return ids;
};

const queryLegacyRules = async function (msg) {
    await init();
    const where = { channelId: { [Op.in]: channelIds(msg) } };
    const result = {
        links: Boolean(await channels.links.findOne({ where })),
        invite: Boolean(await channels.invites.findOne({ where })),
        bypassLogging: Boolean(await channels.bypasslogs.findOne({ where })),
        words: await blacklist.findAll({ where, raw: true })
    };
    return result;
};

const queryGuildChannels = async function (guild, name) {
    await init();
    const result = [];
    const rows = await channels[name].findAll();
    for (const row of rows) {
        const channel = guild.channels.cache.get(row.channelId);
        if (channel?.isTextBased()) {
            result.push(channel);
        }
    }
    return result;
};

const logMessage = async function (msg, kind) {
    if (!msg.guild || !msg.author || msg.author.bot) {
        return;
    }
    const rules = await queryLegacyRules(msg);
    if (rules.bypassLogging) {
        return;
    }
    let content = kind + ": " + msg.author.username + " (" + msg.channelId + ")\n" + msg.cleanContent;
    if (await optOutIntChk(msg.author) === -1) {
        content = kind + ": (Redacted) (" + msg.channelId + ")";
    }
    for (const channel of await queryGuildChannels(msg.guild, "logging")) {
        if (channel.id === msg.channelId) {
            continue;
        }
        try {
            await channel.send({ content: content.slice(0, 1900), allowedMentions: { parse: [] } });
        } catch (error) {
            console.error("Message logging failed:", error.message);
        }
    }
};

const queryMemberMessages = async function (guildId, name) {
    await init();
    const rows = await memberMessages[name].findAll({ where: { serverId: guildId } });
    const result = [];
    for (const row of rows) {
        result.push({ channelId: row.channelId, message: row.joinMsg });
    }
    return result;
};

module.exports = {
    setChannel,
    setWord,
    setMemberMessage,
    queryLegacyRules,
    queryGuildChannels,
    queryMemberMessages,
    logMessage
};
