"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, QrCode } from "lucide-react";
import { channelMeta } from "@/lib/data";
import { Button } from "@/components/ui";
import type { WaStatus } from "@/components/useChannelStatus";

export function WhatsAppConnect({ wa, refresh }: { wa: WaStatus | null; refresh: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const status = wa?.status ?? "idle";

  async function post(url: string) {
    setBusy(true);
    try {
      await fetch(url, { method: "POST" });
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function disconnect() {
    if (!confirm("Disconnect WhatsApp? Your AI will stop replying on this number.")) return;
    await post("/api/whatsapp/disconnect");
  }

  return (
    <div id="whatsapp" className="card mt-6 flex flex-col items-center gap-8 p-8 md:flex-row">
      <div className="flex h-44 w-44 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-raised">
        {status === "qr" && wa?.qr ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={wa.qr} alt="WhatsApp QR code" width={176} height={176} className="h-full w-full bg-white object-contain" />
        ) : status === "connected" ? (
          <CheckCircle2 size={72} className="text-pos" strokeWidth={1.4} />
        ) : status === "connecting" ? (
          <Loader2 size={48} className="animate-spin text-muted" />
        ) : (
          <QrCode size={96} className="text-muted" strokeWidth={1.2} />
        )}
      </div>
      <div>
        <span className="rounded-full bg-pos/10 px-2.5 py-1 text-xs font-semibold" style={{ color: channelMeta.whatsapp.color }}>
          WhatsApp
        </span>
        {status === "connected" ? (
          <>
            <h2 className="mt-3 text-xl font-semibold">Connected{wa?.phone ? ` · +${wa.phone}` : ""}</h2>
            <p className="mt-2 text-sm text-soft">
              {wa?.name ? `${wa.name} is linked. ` : ""}Incoming WhatsApp messages are now being received.
            </p>
            <div className="mt-5">
              <Button variant="secondary" onClick={disconnect}>
                Disconnect
              </Button>
            </div>
          </>
        ) : (
          <>
            <h2 className="mt-3 text-xl font-semibold">Link a new WhatsApp number</h2>
            <ol className="mt-3 space-y-1.5 text-sm text-soft">
              <li>1. Open WhatsApp on your phone → Settings → Linked devices.</li>
              <li>2. Tap “Link a device” and scan the QR code.</li>
              <li>3. Your AI assistant starts replying within seconds.</li>
            </ol>
            {wa?.error && <p className="mt-3 text-sm" style={{ color: "#be123c" }}>{wa.error}</p>}
            <div className="mt-5 flex items-center gap-3">
              <Button onClick={() => post("/api/whatsapp/connect")}>
                {busy ? "Starting…" : status === "qr" ? "Refresh QR code" : status === "connecting" ? "Connecting…" : "Generate QR code"}
              </Button>
              {status === "qr" && <span className="text-xs text-muted">Scan within a minute; the code refreshes automatically.</span>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
