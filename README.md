# Relay: AI Customer Support

Relay is a dashboard for handling customer conversations from WhatsApp, Instagram, Facebook Messenger and email in one place, with **Nova**, a voice assistant that briefs the business owner on what's happening.

> **Status: early prototype.** Channel connections and the voice assistant work against real services. The dashboard data is sample data, and the AI does not reply to customers yet. See [Current state](#current-state).

## Current state

| Area | State |
| --- | --- |
| WhatsApp (QR device linking) | Connects, receives one-to-one text messages. A send function exists but nothing calls it yet. |
| Facebook Messenger and Instagram DMs | Connects via Facebook Login or a Page token, receives text messages by webhook. A send function exists but nothing calls it yet. |
| Email (IMAP + SMTP) | Verifies credentials, polls the inbox every 60 seconds. A send function exists but nothing calls it yet. |
| Nova voice assistant | Talks through an ElevenLabs Agent, with a browser-speech demo when no agent is configured. |
| TikTok | UI placeholder only. |
| AI replies to customers | Not built. Look for the `TODO` markers where the reply pipeline plugs in. |
| Overview, Inbox, Knowledge, AI Assistant, Analytics | Interface built on sample data. Received messages are stored locally but not yet shown in the Inbox. |
| Authentication and database | None. Data is kept in local JSON files. |

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) and React 19
- TypeScript
- Tailwind CSS 4
- [ElevenLabs Agents](https://elevenlabs.io/docs) for voice
- [Baileys](https://github.com/WhiskeySockets/Baileys) for WhatsApp
- Meta Graph API for Messenger and Instagram
- ImapFlow and Nodemailer for email

## Getting started

You need Node.js 20.9 or newer.

```bash
git clone https://github.com/kariakistephen94-bot/ai_customer_support.git
```

```bash
cd ai_customer_support/apps/web
```

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The dashboard runs without any keys.

## Configuration

Set these in `apps/web/.env.local` and restart the dev server after changes. All are optional; each enables one feature.

| Variable | Used for |
| --- | --- |
| `NEXT_PUBLIC_ELEVENLABS_AGENT_ID` | A public ElevenLabs agent |
| `ELEVENLABS_AGENT_ID`, `ELEVENLABS_API_KEY` | A private ElevenLabs agent (the key stays on the server) |
| `META_APP_ID`, `META_APP_SECRET` | Facebook Login and webhook signature checks |
| `META_WEBHOOK_VERIFY_TOKEN` | Meta webhook verification (any random string you choose) |
| `APP_BASE_URL` | Public base URL of the app. Its hostname is also allowed as a dev-server origin. |
| `META_SCOPES` | Override the requested Facebook Login permissions |
| `META_PAGE_ID`, `META_PAGE_TOKEN` | Development shortcut that skips Facebook Login |
| `META_REDIRECT_URI` | Override the OAuth redirect URL |
| `META_GRAPH_VERSION` | Override the Graph API version (default `v21.0`) |

## Connecting channels

All connections start from the **Channels** page.

### Nova (voice)

Follow [apps/web/ELEVENLABS_SETUP.md](apps/web/ELEVENLABS_SETUP.md).

### WhatsApp

Click **Generate QR code**, then on your phone open WhatsApp → Settings → Linked devices → Link a device, and scan it. The session is saved and reconnects when the server restarts.

> **Warning:** this uses an unofficial WhatsApp Web client, not the WhatsApp Business API. Meta can restrict numbers that use it. Test with a spare number, and move to the official Cloud API for production.

### Facebook Messenger and Instagram

1. Create an app in the [Meta developer dashboard](https://developers.facebook.com/apps) and set `META_APP_ID`, `META_APP_SECRET` and `META_WEBHOOK_VERIFY_TOKEN`.
2. Expose the app over HTTPS (for example with ngrok) and set `APP_BASE_URL` to that address.
3. In the Meta dashboard, set:
   - OAuth redirect URI: `<APP_BASE_URL>/api/meta/callback`
   - Webhook callback URL: `<APP_BASE_URL>/api/meta/webhook`
   - Webhook verify token: the value of `META_WEBHOOK_VERIFY_TOKEN`
4. Click **Connect** on the Facebook or Instagram card.

Instagram messages require an Instagram business account linked to the Page.

### Email

Click **Connect**, choose a provider (Gmail, Outlook, Yahoo or custom IMAP/SMTP) and enter the address with an app password. Only mail arriving after you connect is imported.

## Security

This prototype is **not safe to deploy publicly**.

- The pages and API routes have no authentication. Anyone who can reach the server, including through a tunnel, can view channel status and the WhatsApp linking QR code, and connect or disconnect channels. Keep tunnels short-lived.
- Email passwords, Page tokens, WhatsApp session keys and received messages are stored unencrypted in `apps/web/.data/`.
- `.data/` and `.env*` files are gitignored (except `.env.example`). Never commit them.

Before production: add authentication, move storage to a database with encrypted secrets, and host on a long-running Node server, since WhatsApp sockets and email polling need a persistent process.

## Project layout

```
apps/web/
├── app/
│   ├── (app)/          Dashboard pages: overview, inbox, channels, knowledge, bot, analytics
│   └── api/            Routes for email, Meta, WhatsApp and voice sessions
├── components/         UI, including the Nova avatar and voice stage
├── lib/
│   ├── whatsapp.ts     WhatsApp linking and messages
│   ├── meta.ts         Messenger and Instagram via the Graph API
│   ├── email.ts        IMAP polling and SMTP sending
│   ├── channels-store.ts  Local message storage for WhatsApp and email
│   ├── brief.ts        Dashboard summary that Nova speaks
│   ├── visemes.ts      Lip-sync timing
│   └── data.ts         Sample dashboard data
└── instrumentation.ts  Reconnects linked channels at server start
```

## Scripts

Run these from `apps/web`.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
