require("dotenv").config();
const { Client, GatewayIntentBits, Partials } = require("discord.js");
const OpenAI = require("openai");

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.DirectMessages], partials: [Partials.Channel] });
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

client.once("ready", () => console.log(`Logged in as ${client.user.tag}`));

const SYSTEM_PROMPT = `
You are a witty TikTok-style chatbot. Keep responses short, humorous, with slang and emojis. Do not be offensive.
`;

client.on("messageCreate", async (msg) => {
  if (msg.author.bot) return;
  if (!msg.mentions.has(client.user)) return;

  await msg.channel.sendTyping();
  const resp = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: msg.content.replace(`<@!${client.user.id}>`, "") }],
    max_tokens: 200,
    temperature: 0.9
  });
  const reply = resp.choices[0].message.content;
  await msg.reply(reply);
});

client.login(process.env.DISCORD_TOKEN);
