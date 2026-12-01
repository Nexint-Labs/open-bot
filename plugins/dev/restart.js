const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { log } = require('@nexint/lumina/core/log.mjs');
const { getConfig } = require('@nexint/lumina/core/getConfig');
const { gracefulShutdown } = require('@nexint/lumina/power');
const { spawn } = require('node:child_process');

const { devID } = require('../../config.js');
const { restart } = getConfig("core/core");

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

module.exports = {
    cooldown: 5,
    data: new SlashCommandBuilder()
        .setName('restart')
        .setDescription('Restarts the bot. Bot owner only.'),
    async execute(interaction) {
        if (interaction.user.id == devID) {
            await interaction.reply({
                content: "Restarting bot!",
                flags: MessageFlags.Ephemeral
            });
            log.info(`User ${interaction.user.id} triggered a bot restart. Restarting now...`);
            const success = await gracefulShutdown("Discord // Restart", false);
            const child = spawn(restart, {
                detached: true,
                shell: true,
                stdio: 'ignore'
            });
            child.once("error", (error) => {
                console.error("Failed to launch restart command:", error);
                process.exit(1);
            });
            child.unref();
            await delay(1000);
            if (!success) {
                process.exit(1);
            }
            process.exit(0);
        } else {
            await interaction.reply({
                content: "You don't have permission to do this.",
                flags: MessageFlags.Ephemeral
            });
        }
        return;
    }
};