"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { channels } from "@/lib/data";
import { Button, ChannelBadge, PageHeader } from "@/components/ui";
import { useChannelStatus } from "@/components/useChannelStatus";
import { WhatsAppConnect } from "@/components/WhatsAppConnect";
import { EmailConnectDialog } from "@/components/EmailConnect";

type MetaPage = {
  pageId: string;
  pageName: string;
  instagramUsername: string | null;
  hasInstagram: boolean;
  fromEnv: boolean;
  facebookMessages: number;
  instagramMessages: number;
};
type MetaStatus = { configured: boolean; pages: MetaPage[] };

const errorText: Record<string, string> = {
  not_configured: "Add META_APP_ID and META_APP_SECRET to .env.local, then restart the dev server.",
  denied: "Facebook login was cancelled.",
  bad_state: "The login session expired. Please try again.",
  no_pages: "No Facebook Pages were shared. Select at least one Page when connecting.",
  failed: "Could not complete the connection. Check the server logs.",
};

function ChannelsInner() {
  const params = useSearchParams();
  const [meta, setMeta] = useState<MetaStatus | null>(null);
  const { wa, email, refresh } = useChannelStatus();
  const [emailOpen, setEmailOpen] = useState(false);

  const load = useCallback(() => {
    fetch("/api/meta/status")
      .then((r) => r.json())
      .then(setMeta)
      .catch(() => setMeta({ configured: false, pages: [] }));
  }, []);
  useEffect(load, [load]);

  async function disconnectEmail() {
    if (!confirm("Disconnect email? New messages will stop arriving.")) return;
    await fetch("/api/email/disconnect", { method: "POST" });
    await refresh();
  }

  async function disconnect(pageId: string) {
    if (!confirm("Disconnect this Page? Messenger and Instagram messages will stop arriving.")) return;
    await fetch("/api/meta/status", { method: "DELETE", body: JSON.stringify({ pageId }) });
    load();
  }

  const err = params.get("meta_error");
  const justConnected = params.get("meta_connected");

  // Live overrides for the Facebook + Instagram cards.
  const live = (type: string) => {
    if (!meta) return null;
    const pages = type === "instagram" ? meta.pages.filter((p) => p.hasInstagram) : meta.pages;
    if (pages.length === 0) return { connected: false, detail: "Not connected", messages: "-", pageId: null as string | null, fromEnv: false };
    const first = pages[0];
    return {
      connected: true,
      detail: type === "instagram" ? `@${first.instagramUsername ?? first.pageName}` : first.pageName,
      messages: String(pages.reduce((n, p) => n + (type === "instagram" ? p.instagramMessages : p.facebookMessages), 0)),
      pageId: first.pageId,
      fromEnv: first.fromEnv,
    };
  };

  return (
    <>
      <PageHeader title="Channels" subtitle="Connect the places your customers already message you." />
      {err && (
        <div className="card mb-4 border-l-4 p-4 text-sm" style={{ borderLeftColor: "#be123c" }}>
          {errorText[err] ?? "Something went wrong connecting to Meta."}
        </div>
      )}
      {justConnected && (
        <div className="card mb-4 border-l-4 p-4 text-sm" style={{ borderLeftColor: "#0f6b5c" }}>
          Connected. New Messenger and Instagram messages will now arrive in your inbox.
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {channels.map((rawChannel) => {
          const isMeta = rawChannel.type === "facebook" || rawChannel.type === "instagram";
          const l = isMeta ? live(rawChannel.type) : null;
          let c = isMeta && l ? { ...rawChannel, detail: l.detail, messages: l.messages, status: l.connected ? "connected" : "available" } : rawChannel;
          if (rawChannel.type === "whatsapp" && wa) {
            const on = wa.status === "connected";
            c = { ...rawChannel, detail: on && wa.phone ? `+${wa.phone}` : "Not connected", messages: on ? String(wa.messages) : "-", status: on ? "connected" : "available" };
          }
          if (rawChannel.type === "email" && email) {
            c = { ...rawChannel, detail: email.connected ? email.address ?? "" : "Not connected", messages: email.connected ? String(email.messages) : "-", status: email.connected ? "connected" : "available" };
          }
          const connected = c.status === "connected";
          return (
            <div key={c.type} className="card flex flex-col p-6">
              <div className="flex items-start justify-between">
                <ChannelBadge type={c.type} box={44} />
                {connected ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-pos/10 px-2.5 py-1 text-xs font-medium text-pos">
                    <CheckCircle2 size={13} /> Connected
                  </span>
                ) : (
                  <span className="rounded-full bg-raised-2 px-2.5 py-1 text-xs font-medium text-muted">
                    Not connected
                  </span>
                )}
              </div>
              <h3 className="mt-4 text-lg font-semibold">{c.name}</h3>
              <p className="text-sm text-muted">{c.detail}</p>
              <p className="mt-1 text-xs text-muted">{c.note}</p>
              <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                <div>
                  <p className="text-xs text-muted">Messages this month</p>
                  <p className="font-semibold">{c.messages}</p>
                </div>
                {isMeta ? (
                  connected && l?.pageId ? (
                    l.fromEnv ? (
                      <span className="text-xs text-muted">Set in .env.local</span>
                    ) : (
                      <Button variant="secondary" onClick={() => disconnect(l.pageId!)}>
                        Disconnect
                      </Button>
                    )
                  ) : (
                    <Button onClick={() => (window.location.href = "/api/meta/connect")}>Connect</Button>
                  )
                ) : rawChannel.type === "whatsapp" ? (
                  <Button
                    variant={connected ? "secondary" : "primary"}
                    onClick={() => document.getElementById("whatsapp")?.scrollIntoView({ behavior: "smooth", block: "center" })}
                  >
                    {connected ? "Manage" : "Connect"}
                  </Button>
                ) : rawChannel.type === "email" ? (
                  connected ? (
                    <Button variant="secondary" onClick={disconnectEmail}>Disconnect</Button>
                  ) : (
                    <Button onClick={() => setEmailOpen(true)}>Connect</Button>
                  )
                ) : (
                  <Button variant={connected ? "secondary" : "primary"}>{connected ? "Manage" : "Connect"}</Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <WhatsAppConnect wa={wa} refresh={refresh} />
      {emailOpen && <EmailConnectDialog onClose={() => setEmailOpen(false)} onConnected={refresh} />}
    </>
  );
}

export default function ChannelsPage() {
  return (
    <Suspense>
      <ChannelsInner />
    </Suspense>
  );
}
