const fs = require('node:fs');
const { log } = require('@nexint/lumina/core/log.mjs');

const Sequelize = require('sequelize');

const moderation = new Sequelize('database', 'user', 'password', {
    host: 'localhost',
    dialect: 'sqlite',
    logging: false,
    // SQLite only
    storage: 'moderation.sqlite',
});

const messages = moderation.define('messages', {
    userId: {
        type: Sequelize.STRING,
    },
    content: {
        type: Sequelize.STRING,
    },
    messageId: {
        type: Sequelize.STRING,
    },
});

let timer = null;
let pending = null;

const post = async function () {
    if (!fs.existsSync('./store')) {
        fs.mkdirSync('./store');
    }

    let date = 0;

    if (fs.existsSync('./store/lastClearMessages.txt')) {
        date = fs.readFileSync('./store/lastClearMessages.txt', { encoding: 'utf8' });
    }

    if (Math.floor(Date.now() / 1000) > Number(date) + 30) {
        await messages.truncate();

        fs.writeFileSync('./store/lastClearMessages.txt', `${Math.floor(Date.now() / 1000)}`);
    }
}

module.exports = {
    async execute() {
        timer = setInterval(() => {
            if (pending) {
                return;
            }

            pending = post().catch(error => {
                log.error("Failed to clear messages.", error);
            }).finally(() => {
                pending = null;
            });
        }, 10000);
    },

    async close() {
        clearInterval(timer);
        timer = null;

        await pending;
        await moderation.close();
    }
}