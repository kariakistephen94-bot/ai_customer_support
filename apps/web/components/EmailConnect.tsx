"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui";

const presets = {
  gmail: { label: "Gmail / Google Workspace", imapHost: "imap.gmail.com", imapPort: 993, smtpHost: "smtp.gmail.com", smtpPort: 465, hint: "Turn on 2-step verification, then create an App Password at myaccount.google.com/apppasswords and use it here." },
  outlook: { label: "Outlook / Microsoft 365", imapHost: "outlook.office365.com", imapPort: 993, smtpHost: "smtp.office365.com", smtpPort: 587, hint: "Your admin must allow IMAP/SMTP; use an app password if MFA is on." },
  yahoo: { label: "Yahoo Mail", imapHost: "imap.mail.yahoo.com", imapPort: 993, smtpHost: "smtp.mail.yahoo.com", smtpPort: 465, hint: "Create an app password in Yahoo Account Security." },
  custom: { label: "Other (custom IMAP/SMTP)", imapHost: "", imapPort: 993, smtpHost: "", smtpPort: 465, hint: "Use the IMAP and SMTP details from your email host." },
} as const;
type PresetKey = keyof typeof presets;

export function EmailConnectDialog({ onClose, onConnected }: { onClose: () => void; onConnected: () => void }) {
  const [preset, setPreset] = useState<PresetKey>("gmail");
  const p = presets[preset];
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [imapHost, setImapHost] = useState<string>(p.imapHost);
  const [imapPort, setImapPort] = useState<number>(p.imapPort);
  const [smtpHost, setSmtpHost] = useState<string>(p.smtpHost);
  const [smtpPort, setSmtpPort] = useState<number>(p.smtpPort);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function choose(k: PresetKey) {
    setPreset(k);
    const n = presets[k];
    setImapHost(n.imapHost);
    setImapPort(n.imapPort);
    setSmtpHost(n.smtpHost);
    setSmtpPort(n.smtpPort);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/email/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ address, password, imapHost, imapPort, smtpHost, smtpPort }),
    });
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!res.ok) return setError(json.error ?? "Could not connect.");
    onConnected();
    onClose();
  }

  const field = "w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-brand";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="card w-full max-w-lg space-y-4 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Connect email</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-muted hover:text-foreground">
            <X size={18} />
          </button>
        </div>

        <label className="block text-sm">
          <span className="mb-1 block text-muted">Provider</span>
          <select className={field} value={preset} onChange={(e) => choose(e.target.value as PresetKey)}>
            {Object.entries(presets).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </label>
        <p className="text-xs text-muted">{p.hint}</p>

        <label className="block text-sm">
          <span className="mb-1 block text-muted">Email address</span>
          <input className={field} type="email" required autoComplete="off" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="support@yourstore.com" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-muted">Password or app password</span>
          <input className={field} type="password" required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>

        <div className="grid grid-cols-3 gap-3 text-sm">
          <label className="col-span-2 block">
            <span className="mb-1 block text-muted">IMAP host</span>
            <input className={field} required value={imapHost} onChange={(e) => setImapHost(e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1 block text-muted">Port</span>
            <input className={field} type="number" required value={imapPort} onChange={(e) => setImapPort(Number(e.target.value))} />
          </label>
          <label className="col-span-2 block">
            <span className="mb-1 block text-muted">SMTP host</span>
            <input className={field} required value={smtpHost} onChange={(e) => setSmtpHost(e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1 block text-muted">Port</span>
            <input className={field} type="number" required value={smtpPort} onChange={(e) => setSmtpPort(Number(e.target.value))} />
          </label>
        </div>

        {error && <p className="text-sm" style={{ color: "#be123c" }}>{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-medium text-brand-ink transition hover:opacity-90 disabled:opacity-60">
            {busy ? "Verifying…" : "Connect"}
          </button>
        </div>
      </form>
    </div>
  );
}
