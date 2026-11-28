"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type WaStatus = {
  status: "idle" | "connecting" | "qr" | "connected";
  qr: string | null;
  phone: string | null;
  name: string | null;
  error: string | null;
  messages: number;
};
export type EmailStatus = {
  connected: boolean;
  address: string | null;
  host: string | null;
  lastPoll: number | null;
  error: string | null;
  messages: number;
};

/** Live WhatsApp + email connection state. Polls fast while a QR/link is in progress, slowly otherwise. */
export function useChannelStatus() {
  const [wa, setWa] = useState<WaStatus | null>(null);
  const [email, setEmail] = useState<EmailStatus | null>(null);
  const waRef = useRef<WaStatus | null>(null);

  const refresh = useCallback(async () => {
    const [w, e] = await Promise.all([
      fetch("/api/whatsapp/status", { cache: "no-store" }).then((r) => r.json()).catch(() => null),
      fetch("/api/email/status", { cache: "no-store" }).then((r) => r.json()).catch(() => null),
    ]);
    if (w) {
      waRef.current = w;
      setWa(w);
    }
    if (e) setEmail(e);
  }, []);

  useEffect(() => {
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      await refresh();
      if (stop) return;
      const s = waRef.current?.status;
      timer = setTimeout(tick, s === "qr" || s === "connecting" ? 2000 : 10000);
    };
    void tick();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [refresh]);

  return { wa, email, refresh };
}
