"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Bot, BookOpen, LayoutDashboard, Inbox, Plug, ChevronsUpDown } from "lucide-react";

const nav = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/inbox", label: "Inbox", icon: Inbox, badge: "3" },
  { href: "/channels", label: "Channels", icon: Plug },
  { href: "/knowledge", label: "Knowledge", icon: BookOpen },
  { href: "/bot", label: "AI Assistant", icon: Bot },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-border bg-sidebar px-4 py-5 lg:flex">
      <div className="mb-7 flex items-center gap-2.5 px-2">
        <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden>
          <rect width="32" height="32" rx="9" fill="var(--brand)" />
          <path
            d="M9 21.5V10.5h7a3.5 3.5 0 0 1 0 7h-4.2M16.5 17.5l5 4"
            fill="none"
            stroke="var(--brand-ink)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="display text-2xl leading-none">Relay</span>
      </div>

      <button className="mb-6 flex items-center gap-3 rounded-xl border border-border bg-surface px-3 py-2.5 text-left transition hover:bg-raised">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-sm font-bold text-brand">S</div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">Shopnova</p>
          <p className="truncate text-xs text-muted">Growth plan</p>
        </div>
        <ChevronsUpDown size={15} className="text-muted" />
      </button>

      <p className="eyebrow mb-2 px-3">Workspace</p>
      <nav className="flex flex-1 flex-col gap-0.5">
        {nav.map(({ href, label, icon: Icon, badge }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-surface text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-border"
                  : "text-soft hover:bg-raised"
              }`}
            >
              {active && <span className="absolute -left-4 bottom-2 top-2 w-1 rounded-r-full bg-brand" />}
              <Icon size={18} strokeWidth={active ? 2.2 : 1.8} className={active ? "text-brand" : ""} />
              <span className="flex-1">{label}</span>
              {badge && <span className="rounded-full bg-neg px-1.5 py-0.5 text-[10px] font-bold text-white">{badge}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="rounded-2xl border border-border bg-surface p-4">
        <div className="flex items-center justify-between text-sm">
          <p className="font-semibold">AI usage</p>
          <p className="text-xs text-muted">68%</p>
        </div>
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-raised-2">
          <div className="h-full w-[68%] rounded-full bg-brand" />
        </div>
        <p className="mt-2 text-xs text-muted">3,420 of 5,000 conversations</p>
        <button className="mt-3 w-full rounded-lg border border-border py-1.5 text-xs font-semibold transition hover:bg-raised">
          Upgrade plan
        </button>
      </div>
    </aside>
  );
}
