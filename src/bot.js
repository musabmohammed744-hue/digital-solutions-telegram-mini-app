const { Telegraf, Markup } = require("telegraf");
const config = require("./config");

function createBot() {
  const bot = new Telegraf(config.botToken);

  bot.start(async (ctx) => {
    await ctx.reply(
      "Welcome to Digital Solutions! 🚀\\n\\n" +
      "Explore our web development services, view our work, or request a project quotation in our Mini App.",
      Markup.inlineKeyboard([
        Markup.button.webApp("🚀 Open Digital Solutions", config.webAppUrl)
      ])
    );
  });

  bot.command("app", async (ctx) => {
    await ctx.reply(
      "Open the Digital Solutions app:",
      Markup.inlineKeyboard([
        Markup.button.webApp("Open Mini App", config.webAppUrl)
      ])
    );
  });

  bot.help(async (ctx) => {
    await ctx.reply("Use /start or /app to open our company Mini App.");
  });

  bot.catch((error) => console.error("Telegram bot error:", error));
  return bot;
}

module.exports = { createBot };
