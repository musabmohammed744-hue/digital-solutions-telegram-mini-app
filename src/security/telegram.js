const crypto = require("node:crypto");
const config = require("../config");

/**
 * Validates Telegram Web App initData using Telegram's documented HMAC scheme.
 * Never trust user identity supplied separately by the browser.
 */
function validateTelegramInitData(initData) {
  if (typeof initData !== "string" || !initData || initData.length > 10_000) {
    throw new Error("Missing or invalid Telegram authentication data.");
  }

  const params = new URLSearchParams(initData);
  const receivedHash = params.get("hash");
  if (!receivedHash || !/^[a-f0-9]{64}$/i.test(receivedHash)) {
    throw new Error("Invalid Telegram authentication hash.");
  }

  params.delete("hash");
  // The signature field is not part of the data-check string.
  params.delete("signature");

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const secretKey = crypto
    .createHmac("sha256", config.botToken)
    .update("WebAppData")
    .digest();

  const calculatedHash = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  const a = Buffer.from(calculatedHash, "hex");
  const b = Buffer.from(receivedHash, "hex");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw new Error("Telegram authentication could not be verified.");
  }

  const authDate = Number(params.get("auth_date"));
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(authDate) || authDate > now + 60 || now - authDate > config.initDataMaxAge) {
    throw new Error("Telegram session has expired. Please reopen the app.");
  }

  let user;
  try {
    user = JSON.parse(params.get("user") || "null");
  } catch {
    throw new Error("Invalid Telegram user information.");
  }

  if (!user || !Number.isSafeInteger(user.id)) {
    throw new Error("Telegram user information is missing.");
  }

  return user;
}

function requireTelegramAuth(req, res, next) {
  try {
    const initData = req.get("X-Telegram-Init-Data");
    req.telegramUser = validateTelegramInitData(initData);
    next();
  } catch (error) {
    res.status(401).json({ message: error.message || "Unauthorized." });
  }
}

module.exports = { validateTelegramInitData, requireTelegramAuth };
