const { Collection, Events, MessageFlags } = require('discord.js');
const { log } = require('@nexint/lumina/core/log.mjs');

module.exports = {
    async execute(client) {
        if(!client){
            return;
        }
        client.on(Events.InteractionCreate, async interaction => {
			if (interaction.isAutocomplete()) {
                try {
                    const handler = client.commands.get(interaction.commandName);
                    if (handler?.autocomplete) {
                        await handler.autocomplete(interaction);
                    } else {
                        await interaction.respond([]);
                    }
                } catch (error) {
                    console.error("Autocomplete failed:", error);
                    if (!interaction.responded) {
                        await interaction.respond([]).catch(() => {});
                    }
                }
                return;
            }
            if (!interaction.isChatInputCommand()) return;
			const command = client.commands.get(interaction.commandName);

			if (!command) {
				console.error(`No command matching ${interaction.commandName} was found.`);
				return;
			}

			const { cooldowns } = interaction.client;

			if (!cooldowns.has(command.data.name)) {
				cooldowns.set(command.data.name, new Collection());
			}

			const now = Date.now();
			const timestamps = cooldowns.get(command.data.name);
			const defaultCooldownDuration = 3;
			const cooldownAmount = (command.cooldown ?? defaultCooldownDuration) * 1000;

			if (timestamps.has(interaction.user.id)) {
				const expirationTime = timestamps.get(interaction.user.id) + cooldownAmount;

				if (now < expirationTime) {
					const expiredTimestamp = Math.round(expirationTime / 1000);
					return interaction.reply({ content: `Please wait, you are on a cooldown for \`${command.data.name}\`. You can use it again <t:${expiredTimestamp}:R>.`, flags: MessageFlags.Ephemeral });
				}
			}

			timestamps.set(interaction.user.id, now);
			setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount).unref();

			try {
				await command.execute(interaction);
			} catch (error) {
				try {

					if (interaction.deferred && !interaction.replied) {
						await interaction.editReply({ content: "There was an error while executing this command! Please check the console logs.", components: [] });
					} else if (interaction.replied) {
						await interaction.followUp({ content: 'There was an error while executing this command! Please check the console logs.', flags: MessageFlags.Ephemeral });
					} else {
						await interaction.reply({ content: 'There was an error while executing this command! Please check the console logs.', flags: MessageFlags.Ephemeral });
					}
					log.error(`An error happened while processing a command!`);
					console.error(error);
				}
				catch (replyError) { console.error(replyError); }
			}
		});
    }
}