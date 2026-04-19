require('dotenv').config();
const fs = require('fs');
const { Client, GatewayIntentBits } = require('discord.js');

// ===== نقاط محفوظة =====
const dataFile = './points.json';
let points = {};

if (fs.existsSync(dataFile)) {
  points = JSON.parse(fs.readFileSync(dataFile));
}

function savePoints() {
  fs.writeFileSync(dataFile, JSON.stringify(points, null, 2));
}

// ===== البوت =====
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

// ===== الرتب =====
const rolesConfig = [
  { name: "pro", points: 40 },
  { name: "✧| HELPER |✧", points: 25 },
  { name: "✧| TRIAL MOD |✧", points: 50 },
  { name: "✧| MODERATOR |✧", points: 75 }
];

// ===== تشغيل =====
client.once('ready', () => {
  console.log(`✅ Logged as ${client.user.tag}`);
});

// ===== الأوامر =====
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (!message.guild) return;

  const args = message.content.split(" ");

  const MOD_ROLE_NAME = "✧| MODERATOR |✧";
  const modRole = message.guild.roles.cache.find(r => r.name === MOD_ROLE_NAME);

  if (!modRole) return;

  const hasPermission = message.member.roles.highest.position > modRole.position;

  // ➕ ADD POINTS
  if (args[0] === "!add") {

    if (!hasPermission)
      return message.reply("❌ You are not allowed to give points");

    const user = message.mentions.members.first();
    const amount = parseInt(args[2]);

    if (!user || isNaN(amount))
      return message.reply("❌ Usage: !add @user amount");

    points[user.id] = (points[user.id] || 0) + amount;

    savePoints();

    message.reply(`✅ Added ${amount} points to ${user.user.username}`);

    checkRoles(user);
  }

  // ➖ REMOVE POINTS
  if (args[0] === "!remove") {

    if (!hasPermission)
      return message.reply("❌ You are not allowed to remove points");

    const user = message.mentions.members.first();
    const amount = parseInt(args[2]);

    if (!user || isNaN(amount))
      return message.reply("❌ Usage: !remove @user amount");

    points[user.id] = (points[user.id] || 0) - amount;

    savePoints();

    message.reply(`❌ Removed ${amount} points from ${user.user.username}`);

    checkRoles(user);
  }

  // 📊 POINTS
  if (args[0] === "!points") {
    const user = message.mentions.members.first() || message.member;

    message.reply(`📊 Points: ${points[user.id] || 0}`);
  }
});

// ===== نظام الرتب =====
async function checkRoles(member) {
  const userPoints = points[member.id] || 0;

  for (let roleData of rolesConfig) {

    const role = member.guild.roles.cache.find(r => r.name === roleData.name);
    if (!role) continue;

    if (userPoints >= roleData.points) {
      if (!member.roles.cache.has(role.id)) {
        await member.roles.add(role);
      }
    } else {
      if (member.roles.cache.has(role.id)) {
        await member.roles.remove(role);
      }
    }
  }
}

// ===== تسجيل الدخول =====
client.login(process.env.TOKEN);