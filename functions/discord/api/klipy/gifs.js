const { klipyKey } = require("#config/discord/api/KlipyAPI");
const { searchGif: search } = require("../../../portableGifs.js");

const searchGif = async function (query) {
    return await search(query, klipyKey);
};

module.exports = { searchGif };
