const {klipyKey}=require("#config/discord/api/KlipyAPI");
const {searchGif:search}=require("../../../portableGifs.js");
async function searchGif(query){return search(query,klipyKey);}
module.exports={searchGif};
