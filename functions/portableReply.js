const replyContainer = async function (interaction, title, lines, type, image) {
    let content = "**" + title + "**\n" + lines.join("\n");
    if (image && typeof image.url === "string" && /^https:\/\//.test(image.url)) {
        content += "\n" + image.url;
    }

    const payload = {
        content: content.slice(0, 2000),
        allowedMentions: { parse: [] }
    };

    if (interaction.deferred || interaction.replied) {
        return await interaction.editReply(payload);
    }
    return await interaction.reply(payload);
};

module.exports = { replyContainer };
