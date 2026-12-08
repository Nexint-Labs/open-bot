const {SlashCommandBuilder,EmbedBuilder}=require("discord.js");
const {items}=require("./config.js");
const {balanceCheck,buyItem,queryItem,convItem,consumeItem,updateMulti,queryMulti}=require("../../functions/currency.js");
const {optOutIntChk}=require("../../functions/optOutIntChk.js");
const {openLootBox}=require("../../functions/lootBox.js");
const data=new SlashCommandBuilder().setName("items").setDescription("Shop, inventory and item effects.")
.addSubcommand(s=>s.setName("shop").setDescription("List purchasable items.").addIntegerOption(o=>o.setName("page").setDescription("Page").setMinValue(1)))
.addSubcommand(s=>s.setName("inventory").setDescription("View your inventory.").addIntegerOption(o=>o.setName("page").setDescription("Page").setMinValue(1)))
.addSubcommand(s=>s.setName("buy").setDescription("Buy items.").addIntegerOption(o=>o.setName("id").setDescription("Item ID").setRequired(true).setMinValue(0)).addIntegerOption(o=>o.setName("qty").setDescription("Quantity").setMinValue(1)))
.addSubcommand(s=>s.setName("use").setDescription("Consume items.").addIntegerOption(o=>o.setName("id").setDescription("Item ID").setRequired(true).setMinValue(0)).addIntegerOption(o=>o.setName("qty").setDescription("Quantity").setMinValue(1)))
.addSubcommand(s=>s.setName("multipliers").setDescription("View active multipliers."));
module.exports={data,cooldown:5,async execute(i){
 await i.deferReply();
 if(await optOutIntChk(i.user)===-1)return i.editReply("Economy disabled for opted-out users.");
 const sub=i.options.getSubcommand();let lines=[];
 if(sub==="shop"){for(const item of items)if(item.available)lines.push(item.id+" — "+item.name+" — "+item.value.toLocaleString()+" coins");}
 else if(sub==="inventory"){for(const row of await queryItem(undefined,i.user)){const item=await convItem(row.name);if(item&&row.value>0)lines.push(item.id+" — "+item.name+" × "+row.value.toLocaleString());}}
 else if(sub==="multipliers"){await balanceCheck(i.user);const total=await updateMulti(i.user);lines.push("Total: "+total.toFixed(4)+"x");for(const row of await queryMulti(i.user))if(row.value>0)lines.push(row.name+": "+row.multi+"x"+(row.expire==null?" (permanent)":" until <t:"+Math.floor(row.expire/1000)+":R>"));}
 else {const id=i.options.getInteger("id"),qty=i.options.getInteger("qty")??1;const item=await convItem(id);if(!item||!Number.isSafeInteger(qty)||qty<1)return i.editReply("Invalid item or quantity.");
 if(sub==="buy"){const result=await buyItem(id,i.user,qty);if(!result)return i.editReply(result===false?"Insufficient balance.":"Invalid purchase.");return i.editReply("Bought "+qty+" "+item.name+". Remaining coins: "+result.user.value.toLocaleString());}
 if(!item.effects.consumable)return i.editReply("Item is not consumable.");
 let rewards;if(id===200||id===201){if(qty>1000000)return i.editReply("Maximum 1 million lootboxes.");rewards=await openLootBox(String(id),qty);}
 const result=await consumeItem(i.user,id,qty,rewards);if(!result)return i.editReply("Insufficient items.");return i.editReply(("Used "+qty+" "+item.name+".\n"+result.message+"\nRemaining: "+result.remaining).slice(0,1900));}
 const page=i.options.getInteger("page")??1;const pages=Math.max(1,Math.ceil(lines.length/15));if(page>pages)return i.editReply("Page must be between 1 and "+pages+".");
 await i.editReply({embeds:[new EmbedBuilder().setTitle("Items: "+sub).setDescription(lines.slice((page-1)*15,page*15).join("\n")||"No items.").setFooter({text:"Page "+page+"/"+pages})]});
}};
