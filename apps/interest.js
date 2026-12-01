const fs = require('node:fs');
const { log } = require('@nexint/lumina/core/log.mjs');
const { getConfig } = require('@nexint/lumina/core/getConfig');
const Sequelize = require('sequelize');

const { verbose } = getConfig("core/core");

const currency = new Sequelize('database', 'user', 'password', {
    host: 'localhost',
    dialect: 'sqlite',
    logging: false,
    // SQLite only
    storage: 'currency.sqlite',
});

const bank = currency.define('bank', {
    userId: {
        type: Sequelize.STRING,
    },
    name: {
        type: Sequelize.STRING,
    },
    value: {
        type: Sequelize.DOUBLE,
    },
    maxValue: {
        type: Sequelize.DOUBLE,
    }
});

let timer = null;
let pending = null;

const post = async function () {
    if (!fs.existsSync('./store')) {
        fs.mkdirSync('./store');
    }

    let date = 0;

    if (fs.existsSync('./store/lastInterestDate.txt')) {
        date = fs.readFileSync('./store/lastInterestDate.txt', { encoding: 'utf8' });
    }

    if (Math.floor(Date.now() / 1000) > Number(date) + 86400) {
        await currency.transaction(async transaction => {
            let banks = await bank.findAll({ transaction });
            let interest = 1.1;

            for (const element of banks) {
                if (element.value * interest < element.maxValue) {
                    element.value = Math.floor(element.value * interest);
                }

                await element.save({ transaction });
            }
        });

        fs.writeFileSync('./store/lastInterestDate.txt', `${Math.floor(Date.now() / 1000)}`);

        if (verbose) {
            log.info('Interest accumulated for all members.');
        }
    }
}

const run = function () {
    if (pending) {
        return;
    }

    pending = post().catch(error => {
        log.error("Failed to accumulate interest.", error);
    }).finally(() => {
        pending = null;
    });
}

module.exports = {
    async execute() {
        run();
        timer = setInterval(run, 60000);
    },

    async close() {
        clearInterval(timer);
        timer = null;

        await pending;
        await currency.close();
    }
}