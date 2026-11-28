# Connect Nova to an ElevenLabs Agent

Nova (the AI face on the Overview page) talks through an ElevenLabs Agent. Until you connect one, the mic button plays a **demo voice** from your browser so you can see the lip movement.

## 1. Create the agent
In ElevenLabs → **Agents** → **Create agent**. Pick a voice you like.

**System prompt** (paste this):

```
You are Nova, the AI assistant inside the Relay customer-support dashboard.
You are speaking with the business owner, {{owner_name}}. Your job is to give a clear,
friendly spoken overview of the dashboard and answer follow-up questions about it.
Keep answers to two or three sentences. Never invent numbers; use only this data:

{{dashboard_summary}}
```

**First message**: `Good morning {{owner_name}}. Want a quick overview of your dashboard?`

The app sends `owner_name` and `dashboard_summary` as dynamic variables on every session, and also pushes the same summary as a live context update, so the agent always speaks the numbers on screen.

## 2. Add the keys
Copy `.env.example` to `.env.local`:

- **Public agent:** set `NEXT_PUBLIC_ELEVENLABS_AGENT_ID`.
- **Private agent (recommended for production):** set `ELEVENLABS_AGENT_ID` and `ELEVENLABS_API_KEY`. The key stays on the server; `/api/voice/session` mints a short-lived signed URL.

Restart `npm run dev` after editing `.env.local`.

## 3. Try it
Open the Overview, click the mic, allow the microphone, and say "Brief me". The mouth moves with the agent's live audio level.

## Where things live
- `components/NovaStage.tsx` — avatar, lip-sync loop, voice session
- `app/api/voice/session/route.ts` — agent ID / signed URL endpoint
- `lib/brief.ts` — the dashboard summary the agent reads from (replace with real data later)
