const express = require("express");
const { z } = require("zod");
const Quote = require("../models/Quote");
const { requireTelegramAuth } = require("../security/telegram");

const router = express.Router();

const quoteInput = z.object({
  customerName: z.string().trim().min(2).max(80),
  contact: z.string().trim().min(5).max(120),
  service: z.enum([
    "Business Website",
    "E-commerce Website",
    "Web Application",
    "UI/UX Design",
    "Website Maintenance",
    "Other"
  ]),
  budget: z.string().trim().max(80).optional().default(""),
  details: z.string().trim().min(10).max(2000)
});

router.post("/", requireTelegramAuth, async (req, res, next) => {
  try {
    const parsed = quoteInput.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: "Please check your details and try again.",
        errors: parsed.error.flatten().fieldErrors
      });
    }

    const user = req.telegramUser;
    const quote = await Quote.create({
      ...parsed.data,
      telegramUserId: String(user.id),
      telegramUsername: user.username || ""
    });

    // The bot process sends the admin notification through an event callback.
    req.app.locals.notifyAdmin?.(quote);

    res.status(201).json({
      message: "Your project request has been received.",
      reference: quote._id.toString()
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
