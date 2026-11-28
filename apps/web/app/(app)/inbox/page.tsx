"use client";

import { useState } from "react";
import {
  Bot,
  CheckCheck,
  MoreHorizontal,
  Paperclip,
  Send,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Conversation, conversations, channelMeta, statusMeta } from "@/lib/data";
import { Avatar, ChannelBadge } from "@/components/ui";

const filters = ["All", "Needs human", "AI handling", "Resolved"] as const;
const filterMap: Record<string, Conversation["status"] | undefined> = {
  All: undefined,
  "Needs human": "needs_human",
  "AI handling": "bot",
  Resolved: "resolved",
};

export default function InboxPage() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [activeId, setActiveId] = useState("c1");
  const list = conversations.filter((c) => !filterMap[filter] || c.status === filterMap[filter]);
  const active = conversations.find((c) => c.id === activeId) ?? conversations[0];

  return (
    <div className="card -mt-2 flex h-[calc(100vh-9rem)] overflow-hidden">
      {/* List */}
      <div className="flex w-full max-w-sm shrink-0 flex-col border-r border-border">
        <div className="border-b border-border p-4">
          <h1 className="mb-3 text-lg font-semibold">Inbox</h1>
          <div className="flex flex-wrap gap-1.5">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  filter === f ? "bg-brand text-brand-ink" : "bg-raised-2 text-soft hover:bg-raised-2"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <ul className="scroll-thin flex-1 overflow-y-auto">
          {list.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => setActiveId(c.id)}
                className={`flex w-full gap-3 border-b border-border px-4 py-3.5 text-left transition ${
                  c.id === active.id ? "bg-brand-soft/60" : "hover:bg-raised"
                }`}
              >
                <div className="relative">
                  <Avatar name={c.name} size={40} />
                  <span className="absolute -bottom-1 -right-1 rounded-md bg-background ring-2 ring-background">
                    <ChannelBadge type={c.channel} box={18} />
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <p className="truncate text-sm font-semibold">{c.name}</p>
                    <span className="text-xs text-muted">{c.time}</span>
                  </div>
                  <p className="mt-0.5 truncate text-sm text-muted">{c.preview}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${statusMeta[c.status].cls}`}>
                      {statusMeta[c.status].label}
                    </span>
                    {c.unread > 0 && (
                      <span className="ml-auto rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {c.unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Thread */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 border-b border-border px-6 py-4">
          <Avatar name={active.name} size={40} />
          <div className="flex-1 leading-tight">
            <p className="font-semibold">{active.name}</p>
            <p className="text-xs text-muted">
              {active.handle} · via {channelMeta[active.channel].label}
            </p>
          </div>
          <button className="inline-flex items-center gap-2 rounded-xl border border-border px-3.5 py-2 text-sm font-medium transition hover:bg-raised">
            <UserRound size={15} /> Take over
          </button>
          <button className="inline-flex items-center gap-2 rounded-xl bg-brand px-3.5 py-2 text-sm font-medium text-white transition hover:opacity-90">
            <CheckCheck size={15} /> Resolve
          </button>
          <button className="rounded-lg p-2 text-muted hover:bg-raised-2">
            <MoreHorizontal size={18} />
          </button>
        </div>

        <div className="scroll-thin flex-1 space-y-4 overflow-y-auto bg-raised px-6 py-6">
          {active.messages.map((m, i) => {
            const mine = m.from !== "customer";
            return (
              <div key={i} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className="max-w-[70%]">
                  {mine && (
                    <p className="mb-1 flex items-center justify-end gap-1 text-[11px] font-medium text-muted">
                      {m.from === "bot" ? <Bot size={12} /> : <UserRound size={12} />}
                      {m.from === "bot" ? "AI assistant" : "Agent"}
                    </p>
                  )}
                  <div
                    className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                      m.from === "customer"
                        ? "rounded-bl-md border border-border bg-raised-2"
                        : m.from === "bot"
                          ? "rounded-br-md bg-brand text-brand-ink"
                          : "rounded-br-md bg-foreground text-white"
                    }`}
                  >
                    {m.text}
                  </div>
                  <p className={`mt-1 text-[11px] text-muted ${mine ? "text-right" : ""}`}>{m.time}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="border-t border-border p-4">
          <div className="mb-3 flex items-center gap-2 rounded-xl bg-brand/10 px-3.5 py-2.5 text-sm text-brand">
            <Sparkles size={15} className="shrink-0" />
            <span className="flex-1 truncate">
              <b>Suggested reply:</b> I've confirmed the duplicate charge and started your refund. It should reach you in 3-5 days.
            </span>
            <button className="shrink-0 font-semibold hover:underline">Use</button>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/20">
            <button className="rounded-lg p-1.5 text-muted hover:bg-raised-2">
              <Paperclip size={17} />
            </button>
            <input className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted" placeholder="Reply as agent…" />
            <button className="rounded-lg bg-brand p-2 text-white transition hover:opacity-90">
              <Send size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Details */}
      <aside className="hidden w-72 shrink-0 border-l border-border p-5 2xl:block">
        <div className="flex flex-col items-center text-center">
          <Avatar name={active.name} size={64} />
          <p className="mt-3 font-semibold">{active.name}</p>
          <p className="text-xs text-muted">{active.handle}</p>
        </div>
        <dl className="mt-6 space-y-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Channel</dt>
            <dd className="font-medium">{channelMeta[active.channel].label}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Sentiment</dt>
            <dd className="font-medium capitalize">{active.sentiment}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Orders</dt>
            <dd className="font-medium">6 · ₦184,500</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Customer since</dt>
            <dd className="font-medium">Jan 2025</dd>
          </div>
        </dl>
        <p className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-muted">Tags</p>
        <div className="flex flex-wrap gap-1.5">
          {active.tags.map((t) => (
            <span key={t} className="rounded-full bg-raised-2 px-2.5 py-1 text-xs font-medium text-soft">
              {t}
            </span>
          ))}
        </div>
        <p className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-muted">AI summary</p>
        <p className="rounded-xl bg-raised p-3 text-sm leading-relaxed text-soft">
          Customer reports a duplicate charge on a recent order and wants a refund. Escalated because refunds need human approval.
        </p>
      </aside>
    </div>
  );
}
