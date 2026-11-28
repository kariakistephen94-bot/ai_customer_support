// WhatsApp via QR-code device linking (Baileys, the unofficial WhatsApp Web protocol). Server-only.
// NOTE: this is not the official WhatsApp Business API. Meta can restrict numbers that use unofficial
// clients, so test with a spare number first. For production-scale use, move to the Cloud API.
import { promises as fs } from "node:fs";
import path from "node:path";
import makeWASocket, { DisconnectReason, fetchLatestBaileysVersion, useMultiFileAuthState } from "@whiskeysockets/baileys";
import pino from "pino";
import QRCode from "qrcode";
import { DATA_DIR, addMessages } from "./channels-store";

const AUTH_DIR = path.join(DATA_DIR, "wa-auth");

type Sock = ReturnType<typeof makeWASocket>;
type WaState = {
  status: "idle" | "connecting" | "qr" | "connected";
  qr: string | null; // data URL of the current QR code
  phone: string | null;
  name: string | null;
  error: string | null;
  sock: Sock | null;
  starting: boolean;
};

// Kept on globalThis so dev hot-reloads don't spawn duplicate sockets.
const g = globalThis as unknown as { __waState?: WaState };
function st(): WaState {
  return (g.__waState ??= { status: "idle", qr: null, phone: null, name: null, error: null, sock: null, starting: false });
}

export function whatsappStatus() {
  const s = st();
  return { status: s.status, qr: s.qr, phone: s.phone, name: s.name, error: s.error };
}

export async function startWhatsApp() {
  const s = st();
  if (s.sock || s.starting) return;
  s.starting = true;
  s.error = null;
  if (s.status === "idle") s.status = "connecting";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Baileys helper, not a React hook
    const { state: auth, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
    const { version } = await fetchLatestBaileysVersion();
    const sock = makeWASocket({
      version,
      auth,
      logger: pino({ level: "silent" }),
      browser: ["Relay Support", "Chrome", "1.0.0"],
      syncFullHistory: false,
      markOnlineOnConnect: false,
    });
    s.sock = sock;

    sock.ev.on("creds.update", saveCreds);

    sock.ev.on("connection.update", async (u) => {
      if (u.qr) {
        s.qr = await QRCode.toDataURL(u.qr, { margin: 1, width: 320 });
        s.status = "qr";
      }
      if (u.connection === "open") {
        s.status = "connected";
        s.qr = null;
        s.phone = sock.user?.id?.split(":")[0].split("@")[0] ?? null;
        s.name = sock.user?.name ?? null;
      }
      if (u.connection === "close") {
        const code = (u.lastDisconnect?.error as { output?: { statusCode?: number } } | undefined)?.output?.statusCode;
        s.sock = null;
        s.qr = null;
        if (code === DisconnectReason.loggedOut) {
          await fs.rm(AUTH_DIR, { recursive: true, force: true });
          Object.assign(s, { status: "idle", phone: null, name: null });
        } else if (code === DisconnectReason.timedOut && !auth.creds.registered) {
          // QR expired with nobody scanning: stop until the user asks for a new one.
          s.status = "idle";
        } else {
          // Includes "restart required", which WhatsApp always sends right after a successful scan.
          s.status = "connecting";
          setTimeout(() => void startWhatsApp(), 2000);
        }
      }
    });

    sock.ev.on("messages.upsert", async ({ messages, type }) => {
      if (type !== "notify") return;
      const out = [];
      for (const m of messages) {
        const jid = m.key.remoteJid;
        if (!jid || m.key.fromMe || jid.endsWith("@g.us") || jid === "status@broadcast") continue;
        const text = m.message?.conversation || m.message?.extendedTextMessage?.text;
        if (!text || !m.key.id) continue;
        out.push({
          id: m.key.id,
          channel: "whatsapp" as const,
          from: jid,
          name: m.pushName ?? undefined,
          text,
          timestamp: Number(m.messageTimestamp ?? Date.now() / 1000) * 1000,
        });
      }
      if (out.length) await addMessages(out);
      // TODO: hand off to the AI reply pipeline, then call sendWhatsApp(jid, reply).
    });
  } catch (e) {
    s.sock = null;
    s.status = "idle";
    s.error = e instanceof Error ? e.message : "Could not start WhatsApp";
  } finally {
    s.starting = false;
  }
}

export async function sendWhatsApp(jid: string, text: string) {
  const sock = st().sock;
  if (!sock || st().status !== "connected") throw new Error("WhatsApp is not connected");
  await sock.sendMessage(jid, { text });
}

export async function disconnectWhatsApp() {
  const s = st();
  try {
    await s.sock?.logout();
  } catch {
    // Already closed; clean up locally.
  }
  s.sock = null;
  await fs.rm(AUTH_DIR, { recursive: true, force: true });
  Object.assign(s, { status: "idle", qr: null, phone: null, name: null, error: null });
}

/** Called at server start: reconnect automatically if this device was linked before. */
export async function resumeWhatsApp() {
  try {
    await fs.access(path.join(AUTH_DIR, "creds.json"));
    await startWhatsApp();
  } catch {
    // Not linked yet.
  }
}
