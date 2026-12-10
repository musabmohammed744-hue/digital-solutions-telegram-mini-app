# Digital Solutions — Telegram Mini App

A responsive Telegram Mini App for a web development company. Includes a Telegraf bot, Express API, MongoDB quote storage, Telegram `initData` verification, request validation, rate limiting and admin notifications.

## Requirements

- Node.js 20+
- MongoDB (local, Docker, or managed MongoDB Atlas)
- A Telegram bot token from [@BotFather](https://t.me/BotFather)
- A public HTTPS URL for production (Telegram Mini Apps require HTTPS)

## 1. Install

```bash
npm install
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env`.

Edit `.env`:
- `BOT_TOKEN`: token from BotFather
- `MONGODB_URI`: MongoDB connection string
- `WEB_APP_URL`: public HTTPS URL of this app
- `ADMIN_CHAT_ID`: optional Telegram numeric user ID to receive new quote notifications
- `PORT`: optional, defaults to 3000

Do not commit `.env` or share your bot token.

## 2. Start MongoDB

If Docker is installed:

```bash
docker compose up -d mongo
```

Or use a managed MongoDB service and set `MONGODB_URI`.

## 3. Run locally

```bash
npm run dev
```

The app runs at `http://localhost:3000`. Telegram's Mini App launch requires a public HTTPS URL. For local testing, deploy to an HTTPS host or use a secure development tunnel and set that URL in `WEB_APP_URL`.

Health check: `GET /api/health`.

## 4. Configure Telegram

1. Open [@BotFather](https://t.me/BotFather).
2. Create a bot with `/newbot` if you have not already.
3. Set a bot description and profile photo if desired.
4. Configure the Mini App for your bot using BotFather's Mini App settings (commonly `/newapp` for creating an app entry) and set the HTTPS URL.
5. Set the same public URL as `WEB_APP_URL` in the server environment.
6. Start the server. Open your bot in Telegram and send `/start` or `/app`.

The bot also provides a direct Web App keyboard button.

## 5. Admin notifications

Set `ADMIN_CHAT_ID` to your Telegram numeric user ID. Start the bot and send `/start` to it before testing notifications; Telegram bots cannot initiate a private conversation with a user who has not started the bot.

New requests are stored in MongoDB and sent to the configured admin chat. If notification delivery fails, the quote remains saved.

## 6. Production deployment

Deploy the Node application and MongoDB to hosting that supports persistent Node processes. Configure all environment variables in the host's secret/environment settings. Use HTTPS and a domain you control. Keep the process running with your hosting provider or a process manager.

Docker:

```bash
docker compose up --build -d
```

For a public production deployment, use a managed MongoDB database with authentication, backups, network restrictions and TLS. Do not expose the MongoDB port publicly.

## Security notes

- The API verifies Telegram Mini App `initData` with the bot token and rejects expired or invalid signatures.
- The API does not trust a Telegram user ID sent in the JSON body.
- Quote fields are validated server-side and request bodies are size-limited.
- API requests are rate-limited and common security headers are enabled.
- Serve the app only over HTTPS in production.
- Keep `BOT_TOKEN` and MongoDB credentials secret. Rotate them immediately if exposed.
- Add a privacy policy and confirm your local legal/data-protection requirements before collecting real customer information.
- The sample contact email and company details in `frontend/index.html` are placeholders; replace them with real company contact details.
- Admin notifications are best-effort; database storage is the source of truth.

## API

### `POST /api/quotes`

Required header: `X-Telegram-Init-Data` containing the raw `Telegram.WebApp.initData` string.

JSON body:

```json
{
  "customerName": "Alex Morgan",
  "contact": "alex@example.com",
  "service": "Business Website",
  "budget": "30,000–50,000 ETB",
  "details": "I need a responsive website for my business."
}
```

The server returns a request reference on success. This endpoint is intended to be called from the Telegram Mini App, not directly from a regular browser.

## Customization

- Edit company content and contact details in `frontend/index.html`.
- Adjust colors and layout in `frontend/style.css`.
- Add services to the form enum in `src/routes/quotes.js` and the select menu in `frontend/index.html`.
- Bot welcome text and launch buttons are in `src/bot.js`.
