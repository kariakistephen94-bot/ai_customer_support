// Shared inbound-message store for WhatsApp and email. Server-only.
// Simple JSON file (gitignored .data/). Swap for a real database before production.
import { promises as fs } from "node:fs";
import path from "node:path";

export const DATA_DIR = path.join(process.cwd(), ".data");

export type ChannelMessage = {
  id: string;
  channel: "whatsapp" | "email";
  from: string; // WhatsApp JID or email address
  name?: string;
  subject?: string;
  text: string;
  timestamp: number;
};

const FILE = path.join(DATA_DIR, "channels.json");
let queue: Promise<unknown> = Promise.resolve();

async function read(): Promise<ChannelMessage[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as ChannelMessage[];
  } catch {
    return [];
  }
}

/** Appends messages (de-duplicated by id), serialised so concurrent writers don't clobber each other. */
export function addMessages(msgs: ChannelMessage[]) {
  queue = queue.then(async () => {
    const all = await read();
    const seen = new Set(all.map((m) => `${m.channel}:${m.id}`));
    for (const m of msgs) if (!seen.has(`${m.channel}:${m.id}`)) all.push(m);
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(all.slice(-2000), null, 2), { mode: 0o600 });
  });
  return queue;
}

export async function countMessages(channel: ChannelMessage["channel"]) {
  await queue;
  return (await read()).filter((m) => m.channel === channel).length;
}
