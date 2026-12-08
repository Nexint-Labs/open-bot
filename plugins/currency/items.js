const { SlashCommandBuilder } = require("discord.js");
const { items } = require("./config.js");
const { balanceCheck, buyItem, queryItem, convItem, consumeItem, updateMulti, queryMulti } = require("../../functions/currency.js");
const { optOutIntChk } = require("../../functions/optOutIntChk.js");
const data = new SlashCommandBuilder()
    .setName("items")
    .setDescription("Shop, inventory and item effects.")
    .addSubcommand(subcommand =>
        subcommand.setName("shop").setDescription("List purchasable items.")
            .addIntegerOption(option =>
                option.setName("page").setDescription("Page").setMinValue(1)))
    .addSubcommand(subcommand =>
        subcommand.setName("inventory").setDescription("View your inventory.")
            .addIntegerOption(option =>
                option.setName("page").setDescription("Page").setMinValue(1)))
    .addSubcommand(subcommand =>
        subcommand.setName("buy").setDescription("Buy items.")
            .addIntegerOption(option =>
                option.setName("id").setDescription("Item ID").setRequired(true).setMinValue(0))
            .addIntegerOption(option =>
                option.setName("qty").setDescription("Quantity").setMinValue(1)))
    .addSubcommand(subcommand =>
        subcommand.setName("use").setDescription("Consume items.")
            .addIntegerOption(option =>
                option.setName("id").setDescription("Item ID").setRequired(true).setMinValue(0))
            .addIntegerOption(option =>
                option.setName("qty").setDescription("Quantity").setMinValue(1)))
    .addSubcommand(subcommand =>
        subcommand.setName("multipliers").setDescription("View active multipliers."));

const executeItems = async function (interaction, subcommand) {
    await interaction.deferReply();
    if (await optOutIntChk(interaction.user) === -1) {
        return await interaction.editReply("Economy disabled for opted-out users.");
    }

    const lines = [];
    if (subcommand === "shop") {
        for (const item of items) {
            if (item.available) {
                lines.push(item.id + " — " + item.name + " — " + item.value.toLocaleString() + " coins");
            }
        }
    } else if (subcommand === "inventory") {
        const rows = await queryItem(undefined, interaction.user);
        for (const row of rows) {
            const item = await convItem(row.name);
            if (item && row.value > 0) {
                lines.push(item.id + " — " + item.name + " × " + row.value.toLocaleString());
            }
        }
    } else if (subcommand === "multipliers") {
        await balanceCheck(interaction.user);
        const total = await updateMulti(interaction.user);
        lines.push("Total: " + total.toFixed(4) + "x");
        for (const row of await queryMulti(interaction.user)) {
            if (row.value <= 0) continue;
            let line = row.name + ": " + row.multi + "x";
            if (row.expire == null) {
                line += " (permanent)";
            } else {
                line += " until <t:" + Math.floor(row.expire / 1000) + ":R>";
            }
            lines.push(line);
        }
    } else {
        const id = interaction.options.getInteger("id");
        const qty = interaction.options.getInteger("qty") ?? 1;
        const item = await convItem(id);
        if (!item || !Number.isSafeInteger(qty) || qty < 1) {
            return await interaction.editReply("Invalid item or quantity.");
        }
        if (subcommand === "buy") {
            const result = await buyItem(id, interaction.user, qty);
            if (result === false) {
                return await interaction.editReply("Insufficient balance.");
            }
            if (!result) {
                return await interaction.editReply("Invalid purchase.");
            }
            return await interaction.editReply("Bought " + qty + " " + item.name + ". Remaining coins: " + result.user.value.toLocaleString());
        }
        if (!item.effects.consumable) {
            return await interaction.editReply("Item is not consumable.");
        }
        if ((id === 200 || id === 201) && qty > 1000000) {
            return await interaction.editReply("Maximum 1 million lootboxes.");
        }
        const result = await consumeItem(interaction.user, id, qty);
        if (!result) {
            return await interaction.editReply("Insufficient items.");
        }
        return await interaction.editReply(("Used " + qty + " " + item.name + ".\n" + result.message + "\nRemaining: " + result.remaining).slice(0, 1900));
    }

    let page = 1;
    if (subcommand !== "multipliers") {
        page = interaction.options.getInteger("page") ?? 1;
    }
    const pages = Math.max(1, Math.ceil(lines.length / 15));
    if (page > pages) {
        return await interaction.editReply("Page must be between 1 and " + pages + ".");
    }
    let content = "**Items: " + subcommand + "**\n";
    const pageLines = lines.slice((page - 1) * 15, page * 15);
    content += pageLines.join("\n") || "No items.";
    content += "\n--- Page (" + page + "/" + pages + ") ---";
    await interaction.editReply({ content: content.slice(0, 2000), allowedMentions: { parse: [] } });
};

module.exports = {
    data,
    cooldown: 5,
    executeItems,
    async execute(interaction) {
        await executeItems(interaction, interaction.options.getSubcommand());
    }
};
