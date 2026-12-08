const { log } = require('@nexint/lumina/core/log.mjs');

module.exports = {
    async execute() {

        // Able to use sequelize databases in plugins and have them loaded.
        const Sequelize = require('sequelize');

        const fundb = new Sequelize('database', 'user', 'password', {
            host: 'localhost',
            dialect: 'sqlite',
            logging: false,
            // SQLite only
            storage: 'fundb.sqlite',
        });

        // Databases used.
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

        const notify = fundb.define('notify', {
            userId: {
                type: Sequelize.STRING,
                unique: true
            },
        });

        const kiss = fundb.define('kiss', {
            userId: {
                type: Sequelize.STRING,
            },
            kissedId: {
                type: Sequelize.STRING,
            },
        });

        hugs.sync();
        pat.sync();
        hello.sync();
        boop.sync();
        notify.sync();
        kiss.sync();
        log.info(`Fun DBs loaded!`);
    }
}

