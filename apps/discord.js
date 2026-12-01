
const { Client, Collection, REST, Events } = require("discord.js");
const { loadCommands, deployCommands } = require("#functions/discord/load");
const { log } = require("@nexint/lumina/core/log.mjs");

let client = null;

module.exports = {
    get client() {
        return client;
    },

    async execute() {
        const {
            discordToken: token,
            botStatus,
            botActivity,
            botType,
            intents,
            partials
        } = require("#config/discord/discord");

        client = new Client({
            intents,
            partials,
            presence: {
                status: botStatus,
                activities: [{
                    name: botActivity,
                    type: botType
                }]
            }
        });

        client.commands = new Collection();
        client.cooldowns = new Collection();

        client.on("error", error => {
            log.error("Discord client error.", error);
        });

        client.on("warn", message => {
            log.warn(`Discord client warning: ${message}`);
        });

        client.on("shardError", (error, shardId) => {
            log.error(`Discord shard ${shardId} error.`, error);
        });

        const ready = new Promise(resolve => {
            client.once(Events.ClientReady, resolve);
        });

        try {
            await client.login(token);
            await ready;

            const count = await loadCommands("plugins", client);

            log.success(`Loaded ${count} commands.`);

            const rest = new REST().setToken(token);
            const commands = await deployCommands("plugins", rest);

            log.success(`Deployed ${commands.length} commands.`);
            log.success(`Logged into ${client.user.tag}.`);
        } catch (error) {
            await client.destroy();
            client = null;
            throw error;
        }
    },

    async refresh() {
        await this.close();
        await this.execute();
    },

    async close() {
        if (!client) return;

        await client.destroy();
        client = null;
    },

    async health() {
        return client?.isReady() === true;
    }
};
