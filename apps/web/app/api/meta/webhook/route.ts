import { metaConfig, readStore, verifySignature, writeStore, type InboundMessage } from "@/lib/meta";

// GET: Meta's webhook verification handshake.
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const { verifyToken } = metaConfig();
  if (sp.get("hub.mode") === "subscribe" && verifyToken && sp.get("hub.verify_token") === verifyToken) {
    return new Response(sp.get("hub.challenge") ?? "", { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
}

type MessagingEvent = {
  sender: { id: string };
  recipient: { id: string };
  timestamp: number;
  message?: { mid: string; text?: string; is_echo?: boolean };
};
type Payload = {
  object: "page" | "instagram";
  entry: { id: string; messaging?: MessagingEvent[] }[];
};

// POST: incoming Messenger / Instagram DM events.
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get("x-hub-signature-256"))) {
    return new Response("Invalid signature", { status: 401 });
  }

  const body = JSON.parse(raw) as Payload;
  const channel = body.object === "instagram" ? "instagram" : "facebook";
  const incoming: InboundMessage[] = [];

  for (const entry of body.entry ?? []) {
    for (const ev of entry.messaging ?? []) {
      // Skip echoes of our own sends and non-text events.
      if (!ev.message || ev.message.is_echo || !ev.message.text) continue;
      incoming.push({
        id: ev.message.mid,
        channel,
        pageId: entry.id,
        senderId: ev.sender.id,
        text: ev.message.text,
        timestamp: ev.timestamp,
      });
    }
  }

  if (incoming.length) {
    const store = await readStore();
    const seen = new Set(store.messages.map((m) => m.id));
    for (const m of incoming) if (!seen.has(m.id)) store.messages.push(m);
    store.messages = store.messages.slice(-1000);
    await writeStore(store);
    // TODO: hand off to the AI reply pipeline, then call sendMessage(pageId, senderId, reply).
  }

  // Always 200 quickly so Meta doesn't retry.
  return new Response("EVENT_RECEIVED", { status: 200 });
}
