const { moderateMessage, sendMemberMessage } = require("../../functions/localAutomod.js");
const { logMessage } = require("../../functions/legacyModeration.js");

const handleMessage = async function (msg, isEdit) {
    if (msg.partial) {
        msg = await msg.fetch().catch(() => null);
    }
    if (!msg || !msg.guild || msg.author?.bot) {
        return;
    }

    try {
        await moderateMessage(msg, isEdit);
    } catch (error) {
        console.error("Automod failed:", error);
    }

    try {
        let kind = "Message";
        if (isEdit) {
            kind = "Edited message";
        }
        await logMessage(msg, kind);
    } catch (error) {
        console.error("Message logging failed:", error);
    }
};

module.exports = {
    async execute(client) {
        if (!client) {
            return;
        }
        client.on("messageCreate", msg => {
            void handleMessage(msg, false).catch(console.error);
        });
        client.on("messageUpdate", (oldMessage, newMessage) => {
            if (!newMessage.partial && oldMessage.content === newMessage.content) {
                return;
            }
            void handleMessage(newMessage, true).catch(console.error);
        });
        client.on("guildMemberAdd", member => {
            void sendMemberMessage(member, "join").catch(console.error);
        });
        client.on("guildMemberRemove", member => {
            void sendMemberMessage(member, "leave").catch(console.error);
        });
    }
};
