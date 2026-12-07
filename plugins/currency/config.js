// config file for currency
const { devMode } = require("../../config.js");
module.exports = {
    config() { }, // make the index.js file ignore this file for configs
    jobs: [
        {
            name: "Cleaner", // name
            credit: "popeyes", // credit the person who came up with the idea
            wage: 10000, // wage, +=50%
            maxDays: 7, // max days before ur fired
            promo: 14, // after how many work times
            promoAmount: 1.2, // promotion amount
            chance: 50 // chance
        },
        {
            name: "Photographer",
            credit: "Mistie",
            wage: 20000,
            maxDays: 14,
            promo: 14,
            promoAmount: 1.2,
            chance: 15
        },
        {
            name: "Actor",
            credit: "Shizunyan",
            wage: 100000,
            maxDays: 3,
            promo: 30,
            promoAmount: 1.2,
            chance: 2
        },
        {
            name: "Artist",
            credit: "Shizunyan",
            wage: 2500,
            maxDays: 28,
            promo: 14,
            promoAmount: 1.1,
            chance: 30
        },
        {
            name: "Dancer",
            credit: "Shizunyan",
            wage: 5000,
            maxDays: 4,
            promo: 14,
            promoAmount: 1.2,
            chance: 20
        },
        {
            name: "Engineer",
            credit: "Shizunyan",
            wage: 50000,
            maxDays: 1,
            promo: 21,
            promoAmount: 1.2,
            chance: 7
        },
        {
            name: "Director",
            credit: "Shizunyan",
            wage: 75000,
            maxDays: 1,
            promo: 28,
            promoAmount: 1.3,
            chance: 5
        },
        {
            name: "Singer",
            credit: "Shizunyan",
            wage: 25000,
            maxDays: 14,
            promo: 14,
            promoAmount: 1.5,
            chance: 30
        },
        {
            name: "Tech Support",
            credit: "Popeyes",
            wage: 7500,
            maxDays: 14,
            promo: 7,
            promoAmount: 1.5,
            chance: 30
        },
        {
            name: "Pilot",
            credit: "Popeyes",
            wage: 150000,
            maxDays: 1,
            promo: 7,
            promoAmount: 1.2,
            chance: 4
        },
        {
            name: "Discord Mod",
            credit: "Kira",
            wage: 0,
            maxDays: 2147483648,
            promo: 1,
            promoAmount: 0.001,
            chance: 1
        },
        {
            name: "Miku",
            credit: "Nexint",
            wage: 393939,
            maxDays: 2147483648,
            promo: 14,
            promoAmount: 1.1,
            chance: 1
        },
        {
            name: "Teto",
            credit: "randoteto",
            wage: 401,
            maxDays: 2147483648,
            promo: 28,
            promoAmount: 1.01,
            chance: 1
        },
        {
            name: "Neru",
            credit: "Nexint",
            wage: 1101,
            maxDays: 2147483648,
            promo: 28,
            promoAmount: 1.01,
            chance: 1
        },
        {
            name: "Composer",
            credit: "Nexint",
            wage: 10000,
            maxDays: 3,
            promo: 30,
            promoAmount: 1.3,
            chance: 30
        },
        {
            name: "AI User",
            credit: "Nexint",
            wage: -2147483648,
            maxDays: 2147483648,
            promo: 30,
            promoAmount: 1,
            chance: 1
        },
        {
            name: "Athlete",
            credit: "Nexint",
            wage: 200000,
            maxDays: 3,
            promo: 30,
            promoAmount: 1.3,
            chance: 3
        },
        {
            name: "CEO",
            credit: "Nexint",
            wage: 500000,
            maxDays: 1,
            promo: 14,
            promoAmount: 1.12,
            chance: 1
        },
        {
            name: "Influencer",
            credit: "Nexint",
            wage: 5000,
            maxDays: 1,
            promo: 30,
            promoAmount: 1.5,
            chance: 50
        },
        {
            name: "Cashier",
            credit: "Nexint",
            wage: 8000,
            maxDays: 14,
            promo: 10,
            promoAmount: 1.2,
            chance: 30
        },
        {
            name: "Teacher",
            credit: "Nexint",
            wage: 30000,
            maxDays: 14,
            promo: 14,
            promoAmount: 1.2,
            chance: 15
        },
        {
            name: "Accountant",
            credit: "Nexint",
            wage: 45000,
            maxDays: 7,
            promo: 14,
            promoAmount: 1.2,
            chance: 10
        },
        {
            name: "Programmer",
            credit: "Nexint",
            wage: 65000,
            maxDays: 7,
            promo: 21,
            promoAmount: 1.25,
            chance: 8
        },
        {
            name: "Lawyer",
            credit: "Nexint",
            wage: 100000,
            maxDays: 3,
            promo: 28,
            promoAmount: 1.3,
            chance: 3
        },
        {
            name: "Doctor",
            credit: "Nexint",
            wage: 150000,
            maxDays: 3,
            promo: 30,
            promoAmount: 1.3,
            chance: 2
        },
        {
            name: "Actuary",
            credit: "Nexint",
            wage: 125000,
            maxDays: 7,
            promo: 21,
            promoAmount: 1.25,
            chance: 3
        },
        {
            name: "Game Developer",
            credit: "Nexint",
            wage: 40000,
            maxDays: 14,
            promo: 10,
            promoAmount: 1.2,
            chance: 10
        },
        {
            name: "Researcher",
            credit: "Nexint",
            wage: 50000,
            maxDays: 14,
            promo: 30,
            promoAmount: 1.4,
            chance: 5
        },
        {
            name: "System Administrator",
            credit: "Nexint",
            wage: 80000,
            maxDays: 3,
            promo: 14,
            promoAmount: 1.2,
            chance: 5
        },
        {
            name: "Vibe Coder",
            credit: "Nexint",
            wage: 100000,
            maxDays: 7,
            promo: 50,
            promoAmount: 0.95,
            chance: 5
        },
        {
            name: "University Student",
            credit: "Nexint",
            wage: -5000,
            maxDays: 2147483648,
            promo: 30,
            promoAmount: 0.9,
            chance: 10
        },
        {
            name: "Grass Toucher",
            credit: "Nexint",
            wage: 1000000,
            maxDays: 1,
            promo: 100,
            promoAmount: 1.001,
            chance: 1
        },
        {
            name: "Nexint",
            credit: "Nexint",
            wage: 1,
            maxDays: 2147483648,
            promo: 100,
            promoAmount: 1.01,
            chance: 1
        },
        {
            name: "Unemployed",
            credit: "Nexint",
            wage: 0,
            maxDays: 2147483648,
            promo: 1,
            promoAmount: 1,
            chance: 10
        },
        {
            name: "Professional Job Applicant",
            credit: "Nexint",
            wage: 0,
            maxDays: 2147483648,
            promo: 1,
            promoAmount: 1,
            chance: 1
        },
        {
            name: "Money Printer (Dev Mode)",
            credit: "Nexint",
            wage: 1000000000,
            maxDays: 2147483648,
            promo: 1,
            promoAmount: 2,
            chance: devMode ? 1000000 : 0
        },
    ],
    choiceCount: 3, // how many job choices in /apply command
    expChance: 0.5, // exp gain chance (0 - 1)
    expMaxGain: 5, // how much exp to gain (max)
}

