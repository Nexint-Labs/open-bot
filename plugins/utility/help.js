const { SlashCommandBuilder, MessageFlags } = require("discord.js");

module.exports = {
    cooldown: 3,
    data: new SlashCommandBuilder()
        .setName("help")
        .setDescription("Need help tinkering?")
        .addIntegerOption(option =>
            option.setName("page").setRequired(true).setDescription("Page.").setMinValue(1)),

    async execute(interaction) {
        const commands = [];
        for (const command of interaction.client.commands.values()) {
            const data = command.data.toJSON();
            if (data.type && data.type !== 1) {
                continue;
            }
            if (data.default_member_permissions != null && !interaction.memberPermissions?.has(BigInt(data.default_member_permissions))) {
                continue;
            }
            if (!interaction.guildId && data.contexts && !data.contexts.includes(1) && !data.contexts.includes(2)) {
                continue;
            }
            commands.push("/" + data.name + ": " + data.description);
        }
        commands.sort();

        const page = interaction.options.getInteger("page");
        const pageSize = 15;
        const maxPage = Math.max(1, Math.ceil(commands.length / pageSize));
        let content = "# Help Menu:\n";
        if (page > maxPage) {
            content += "Only pages between 1 and " + maxPage + " are valid.";
        } else {
            for (let i = (page - 1) * pageSize; i < Math.min(page * pageSize, commands.length); i++) {
                content += "\n- " + commands[i];
            }
        }
        content += "\n--- Page (" + page + "/" + maxPage + ") ---";
        await interaction.reply({ content: content.slice(0, 2000), flags: MessageFlags.Ephemeral, allowedMentions: { parse: [] } });
    }
};
