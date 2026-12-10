require("dotenv").config();

const required = ["BOT_TOKEN", "MONGODB_URI", "WEB_APP_URL"];
for (const key of required) {
  if (!process.env[key]) throw new Error(`Missing required environment variable: ${key}`);
}

const webAppUrl = new URL(process.env.WEB_APP_URL);
if (process.env.NODE_ENV === "production" && webAppUrl.protocol !== "https:") {
  throw new Error("WEB_APP_URL must use HTTPS in production.");
}

module.exports = {
  botToken: process.env.BOT_TOKEN,
  mongoUri: process.env.MONGODB_URI,
  webAppUrl: webAppUrl.toString().replace(/\/$/, ""),
  adminChatId: process.env.ADMIN_CHAT_ID || "",
  port: Number(process.env.PORT || 3000),
  initDataMaxAge: Number(process.env.TELEGRAM_INIT_DATA_MAX_AGE_SECONDS || 86400),
  nodeEnv: process.env.NODE_ENV || "development"
};
