const { date } = require("@nexint/lumina/core/date");
const { getConfig } = require("@nexint/lumina/core/getConfig");

const { devName } = getConfig("core/core");
const { appName } = getConfig("cosmetic/config");
const { GatewayIntentBits, Partials, ActivityType } = require("discord.js");

module.exports = {

    // Discord Bot stuff
    // This config handles the Discord bot.

    // Bot stuff, including all API keys.
    discordToken: process.env.DISCORD_TOKEN, // Bot Token
    clientId: process.env.DISCORD_CLIENT_ID, // Bot Client ID
    devId: process.env.DEV_ID, // Dev ID
    devGuild: process.env.DEV_GUILD_ID, // dev guild ID
    intents: [ // Gateway events the bot subscribes to
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.DirectMessages,
    ],
    partials: [ // Partial events the bot subscribes to
        Partials.Channel,
        Partials.Message
    ],

    botActivity: "@Nexint on YT!",
    botStatus: "online",
    botURL: "https://twitch.tv/nexints", // Bot's URL for streaming. Automatically credits me if the botType is streaming!
    botType: ActivityType.Listening,
    footerText: `${appName} © ${date.getFullYear()}. · By @${devName}`,
    inviteChannelID: process.env.INVITE_CHANNEL_ID ?? "", // Optional
}