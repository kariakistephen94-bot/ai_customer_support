import { connectEmail } from "@/lib/email";

type Body = {
  address?: string;
  password?: string;
  imapHost?: string;
  imapPort?: number;
  smtpHost?: string;
  smtpPort?: number;
};

// Verifies IMAP + SMTP credentials, saves them and starts receiving mail.
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Body;
  if (!b.address || !b.password || !b.imapHost || !b.smtpHost) {
    return Response.json({ error: "Email, password, IMAP host and SMTP host are required." }, { status: 400 });
  }
  const imapPort = Number(b.imapPort) || 993;
  const smtpPort = Number(b.smtpPort) || 465;
  try {
    await connectEmail({
      address: b.address.trim(),
      password: b.password,
      imap: { host: b.imapHost.trim(), port: imapPort, secure: imapPort === 993 },
      smtp: { host: b.smtpHost.trim(), port: smtpPort, secure: smtpPort === 465 },
    });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Could not connect." }, { status: 400 });
  }
}
