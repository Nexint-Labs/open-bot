const { version, versionID, botChannel } = require('../config.js');
const { latestVersion } = require('../index.js');

const Sequelize = require('sequelize');
const { log } = require('@nexint/lumina/core/log.mjs');
const devdb = new Sequelize('database', 'user', 'password', {
    host: 'localhost',
    dialect: 'sqlite',
    logging: false,
    // SQLite only
    storage: 'devdb.sqlite',
});

const chatLog = devdb.define('chatLog', {
    channelId: Sequelize.STRING,
    content: Sequelize.TEXT,
    author: Sequelize.STRING
});

const updates = devdb.define('updates', {
    channelId: {
        type: Sequelize.STRING,
    },
    channel: {
        type: Sequelize.STRING,
    },
    type: {
        type: Sequelize.STRING,
    },
});

module.exports = {
    // Example of a help menu given by the bot.
    // Input: none
    // Expected Return: An array of strings.
    help() {
        return [
            'Developer:',
            '/announce (channel) (msg) - Sends a message as the bot!',
            'Note that (channel) is the options in /plugins/admin/config.js',
            '/print (args) - Prints stuff to the console!',
            'By default, /print prints what possible arguments there are.',
        ];
    },
    // Example of a command in the CLI (command line) of the bot.
    // Input: command given by the bot, readline function, client
    // Expected Return: true or false depending on if the command was valid or not. Otherwise, this breaks the code used to determine if a command is valid or not.
    async command(command) {
        switch (command.split(" ")[0].toLowerCase()) {
            case "/announce": // A way to send messages to specific channels as the bot!
                let updateChannel = command.split(" ")[1]
                let sentMessage = "";
                for (let i = 2; i < command.split(" ").length; i++) {
                    sentMessage = sentMessage + command.split(" ")[i] + " ";
                }
                const updateChannels = await updates.findAll({ attributes: ['channelId', 'channel', 'type'] });
                let channels = 0;
                updateChannels.forEach(async updates => {
                    let channel = await client.channels.fetch(updates.channelId);
                    if (updates.type == "dms") {
                        if (updates.channel == updateChannel) {
                            channel.send(sentMessage);
                            channels += 1;
                        }
                    } else {
                        if (channel.permissionsFor(channel.guild.members.me).has(['ViewChannel', 'SendMessages'], true) && updates.channel == updateChannel) {
                            channel.send(sentMessage);
                            channels += 1;
                        }
                    }
                })
                await chatLog.create({
                    channelId: "console",
                    content: "console" + " : " + sentMessage,
                    author: "console"
                });
                log.info(`Sent ${sentMessage}as the bot to channel ${updateChannel}! (${channels} servers contacted)!`);
                return true;
            case "/print": // Prints various things. This mostly serves as a developer command.
                let print;
                if (command.split(" ")[1] != undefined) {
                    print = command.split(" ")[1].toLowerCase();
                }
                switch (print) {
                    case "v":
                    case 'version':
                        log.info(`Printing the version`);
                        log.info(`${version} (Version ID: ${versionID}) / Latest version ID: ${latestVersion}.`);
                        if (latestVersion > versionID) {
                            log.info(`${latestVersion - versionID} commits behind.`);
                        } else if (latestVersion == 0) {
                            log.warn(`The bot can't check for updates!`);
                        } else if (latestVersion < versionID) {
                            log.info(`${versionID - latestVersion} commits ahead.`);
                        } else {
                            log.info(`Running the latest version.`);
                        }
                        log.info('\x1b[36m--------------------- Nex 2025 ---------------------\x1b[0m');
                        break;
                    case "b":
                    case 'build':
                        log.info(`Printing the build!`);
                        log.info(`v${version}-${botChannel}.`);
                        log.info('\x1b[36m--------------------- Nex 2025 ---------------------\x1b[0m');
                        break;
                    default:
                        log.warn(`Not a valid argument.`);
                        log.info(`Valid arguments:`);
                        log.info(`version - prints version info`);
                        log.info(`build - prints bot build`);
                        log.info('\x1b[36m--------------------- Nex 2025 ---------------------\x1b[0m');
                }
                return true;
            default:
                return false;
        }
    }
}