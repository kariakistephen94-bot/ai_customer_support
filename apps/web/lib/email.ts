// Email channel over IMAP (receive) + SMTP (send). Server-only.
// Credentials are stored in .data/email.json (gitignored, 0600). Encrypt or use a secrets store before production.
import { promises as fs } from "node:fs";
import path from "node:path";
import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import nodemailer from "nodemailer";
import { DATA_DIR, addMessages } from "./channels-store";

export type EmailConfig = {
  address: string;
  password: string;
  imap: { host: string; port: number; secure: boolean };
  smtp: { host: string; port: number; secure: boolean };
  connectedAt: string;
  lastUid?: number;
};

const FILE = path.join(DATA_DIR, "email.json");
const POLL_MS = 60_000;

type EmailRuntime = { timer?: NodeJS.Timeout; polling: boolean; lastPoll?: number; error: string | null };
const g = globalThis as unknown as { __email?: EmailRuntime };
const rt = () => (g.__email ??= { polling: false, error: null });

export async function loadEmailConfig(): Promise<EmailConfig | null> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as EmailConfig;
  } catch {
    return null;
  }
}

async function saveEmailConfig(cfg: EmailConfig) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(cfg, null, 2), { mode: 0o600 });
}

function imapClient(cfg: EmailConfig) {
  const c = new ImapFlow({
    host: cfg.imap.host,
    port: cfg.imap.port,
    secure: cfg.imap.secure,
    auth: { user: cfg.address, pass: cfg.password },
    logger: false,
  });
  c.on("error", () => {}); // surfaced via the rejected promise instead of an unhandled event
  return c;
}

const smtpTransport = (cfg: EmailConfig) =>
  nodemailer.createTransport({
    host: cfg.smtp.host,
    port: cfg.smtp.port,
    secure: cfg.smtp.secure,
    auth: { user: cfg.address, pass: cfg.password },
  });

/** Verifies both IMAP and SMTP logins. Throws a readable error on failure. */
export async function verifyEmail(cfg: EmailConfig) {
  const imap = imapClient(cfg);
  try {
    await imap.connect();
  } catch (e) {
    throw new Error(`IMAP login failed: ${errText(e)}`);
  } finally {
    await imap.logout().catch(() => {});
  }
  try {
    await smtpTransport(cfg).verify();
  } catch (e) {
    throw new Error(`SMTP login failed: ${errText(e)}`);
  }
}

function errText(e: unknown) {
  const x = e as { responseText?: string; message?: string };
  return x.responseText || x.message || "unknown error";
}

export async function connectEmail(input: Omit<EmailConfig, "connectedAt" | "lastUid">) {
  const cfg: EmailConfig = { ...input, connectedAt: new Date().toISOString() };
  await verifyEmail(cfg);
  await saveEmailConfig(cfg); // lastUid is set on the first poll, so only mail arriving from now on is imported
  startEmailPolling();
}

export async function disconnectEmail() {
  const r = rt();
  if (r.timer) clearInterval(r.timer);
  r.timer = undefined;
  r.error = null;
  r.lastPoll = undefined;
  await fs.rm(FILE, { force: true });
}

export async function emailStatus() {
  const cfg = await loadEmailConfig();
  const r = rt();
  return {
    connected: Boolean(cfg),
    address: cfg?.address ?? null,
    host: cfg?.imap.host ?? null,
    lastPoll: r.lastPoll ?? null,
    error: r.error,
  };
}

async function pollOnce() {
  const r = rt();
  if (r.polling) return;
  const cfg = await loadEmailConfig();
  if (!cfg) return;
  r.polling = true;
  const client = imapClient(cfg);
  try {
    await client.connect();
    const lock = await client.getMailboxLock("INBOX");
    try {
      const mailbox = client.mailbox as { uidNext?: number } | false;
      const uidNext = mailbox ? (mailbox.uidNext ?? 1) : 1;
      if (cfg.lastUid === undefined) {
        cfg.lastUid = uidNext - 1; // first run: start from now
      } else if (uidNext - 1 > cfg.lastUid) {
        const found: Parameters<typeof addMessages>[0] = [];
        let maxUid = cfg.lastUid;
        for await (const msg of client.fetch(`${cfg.lastUid + 1}:*`, { uid: true, source: true }, { uid: true })) {
          if (msg.uid <= cfg.lastUid) continue; // IMAP returns the last message when the range is empty
          maxUid = Math.max(maxUid, msg.uid);
          if (!msg.source) continue;
          const parsed = await simpleParser(msg.source);
          const from = parsed.from?.value[0];
          if (!from?.address || from.address.toLowerCase() === cfg.address.toLowerCase()) continue;
          found.push({
            id: parsed.messageId || `${cfg.address}:${msg.uid}`,
            channel: "email",
            from: from.address,
            name: from.name || undefined,
            subject: parsed.subject,
            text: (parsed.text || "").trim().slice(0, 5000),
            timestamp: (parsed.date ?? new Date()).getTime(),
          });
        }
        if (found.length) await addMessages(found);
        cfg.lastUid = maxUid;
        // TODO: hand off to the AI reply pipeline, then call sendEmail(...).
      }
      await saveEmailConfig(cfg);
    } finally {
      lock.release();
    }
    r.error = null;
    r.lastPoll = Date.now();
  } catch (e) {
    r.error = errText(e);
  } finally {
    await client.logout().catch(() => {});
    r.polling = false;
  }
}

export function startEmailPolling() {
  const r = rt();
  if (r.timer) clearInterval(r.timer);
  void pollOnce();
  r.timer = setInterval(() => void pollOnce(), POLL_MS);
}

export async function sendEmail(to: string, subject: string, text: string, inReplyTo?: string) {
  const cfg = await loadEmailConfig();
  if (!cfg) throw new Error("Email is not connected");
  await smtpTransport(cfg).sendMail({
    from: cfg.address,
    to,
    subject,
    text,
    ...(inReplyTo ? { inReplyTo, references: inReplyTo } : {}),
  });
}

export async function resumeEmail() {
  if (await loadEmailConfig()) startEmailPolling();
}
