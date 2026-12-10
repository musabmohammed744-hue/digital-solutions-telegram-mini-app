const express = require("express");
const mongoose = require("mongoose");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("node:path");
const config = require("./config");
const Quote = require("./models/Quote");
const quoteRoutes = require("./routes/quotes");
const { createBot } = require("./bot");

async function main() {
  await mongoose.connect(config.mongoUri);
  console.log("Connected to MongoDB.");

  const app = express();
  const bot = createBot();

  app.disable("x-powered-by");
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "https://telegram.org"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'"],
        frameAncestors: ["'self'", "https://web.telegram.org", "https://*.telegram.org"]
      }
    },
    crossOriginEmbedderPolicy: false
  }));

  app.use(express.json({ limit: "20kb" }));
  app.use("/api/", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message: "Too many requests. Please try again later." }
  }));

  app.locals.notifyAdmin = async (quote) => {
    if (!config.adminChatId) return;
    const message =
      "📩 NEW PROJECT REQUEST\\n\\n" +
      `Name: ${quote.customerName}\\n` +
      `Contact: ${quote.contact}\\n` +
      `Service: ${quote.service}\\n` +
      `Budget: ${quote.budget || "Not provided"}\\n` +
      `Details: ${quote.details}\\n` +
      `Telegram ID: ${quote.telegramUserId}\\n` +
      `Reference: ${quote._id}`;
    try {
      await bot.telegram.sendMessage(config.adminChatId, message);
    } catch (error) {
      console.error("Could not notify admin:", error.message);
    }
  };

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "digital-solutions-mini-app" });
  });

  app.use("/api/quotes", quoteRoutes);

  app.use(express.static(path.join(__dirname, "..", "frontend"), {
    extensions: ["html"],
    maxAge: config.nodeEnv === "production" ? "1h" : 0
  }));

  app.use((error, _req, res, _next) => {
    console.error(error);
    res.status(500).json({ message: "An unexpected server error occurred." });
  });

  const server = app.listen(config.port, () => {
    console.log(`Mini App server listening on port ${config.port}`);
  });

  await bot.launch();
  console.log("Telegram bot is running.");

  const shutdown = async (signal) => {
    console.log(`${signal} received; shutting down.`);
    bot.stop(signal);
    server.close();
    await mongoose.disconnect();
    process.exit(0);
  };

  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch((error) => {
  console.error("Startup failed:", error);
  process.exit(1);
});
