import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, ChevronRight, Clock, Plus } from "lucide-react";
import { ChannelType, stats, team, topTopics } from "@/lib/data";
import { Avatar, Button, ChannelBadge, Sparkline } from "@/components/ui";
import AiHub from "@/components/AiHub";
import { ChannelDonut, VolumeChart } from "@/components/charts";

const queue = [
  { name: "Amara Okafor", topic: "Charged twice · refund", wait: "2 min", channel: "whatsapp" as ChannelType, urgent: true },
  { name: "Sofia Alvarez", topic: "Wholesale pricing, 200+ units", wait: "21 min", channel: "email" as ChannelType, urgent: false },
  { name: "James Carter", topic: "Damaged item on arrival", wait: "26 min", channel: "instagram" as ChannelType, urgent: false },
  { name: "Ngozi Obi", topic: "Change delivery address", wait: "31 min", channel: "facebook" as ChannelType, urgent: false },
];

const trending = [
  { topic: "Order status", meta: "812 chats · 96% solved by AI", delta: "+8%" },
  { topic: "Shipping & delivery", meta: "604 chats · 91% solved by AI", delta: "+3%" },
  { topic: "Refunds & returns", meta: "377 chats · 42% solved by AI", delta: "+19%" },
];

function SectionTitle({ title, sub, href, link }: { title: string; sub?: string; href?: string; link?: string }) {
  return (
    <div className="mb-5 flex items-start justify-between">
      <div>
        <h2 className="display text-2xl leading-tight">{title}</h2>
        {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
      </div>
      {href && (
        <Link href={href} className="inline-flex items-center gap-0.5 text-sm font-medium text-brand hover:underline">
          {link} <ChevronRight size={15} />
        </Link>
      )}
    </div>
  );
}

export default function OverviewPage() {
  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Thursday, 19 November</p>
          <h1 className="display text-5xl leading-none">Good morning, Kemi</h1>
          <p className="mt-3 text-[15px] text-muted">Talk to Nova for a spoken briefing, or scan the numbers below.</p>
        </div>
        <Button>
          <Plus size={15} /> Connect channel
        </Button>
      </div>

      <AiHub />

      {/* KPIs */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className="card p-5">
            <p className="text-sm font-medium text-muted">{s.label}</p>
            <div className="mt-3 flex items-end justify-between">
              <p className="display text-[44px] leading-none tabular-nums">{s.value}</p>
              <Sparkline data={s.spark} color={["var(--brand)", "#25a667", "#2f80ed", "#d97706"][i]} />
            </div>
            <p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-pos">
              {s.up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
              {s.delta} <span className="font-normal text-muted">vs last week</span>
            </p>
          </div>
        ))}
      </div>

      {/* Volume + channel mix */}
      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="card p-6 xl:col-span-2">
          <div className="flex items-start justify-between">
            <SectionTitle title="Conversation volume" sub="Handled by AI and by your team, last 7 days" />
            <div className="flex items-center gap-4 text-xs text-muted">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-brand" /> AI
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-brand/30" /> Human
              </span>
            </div>
          </div>
          <VolumeChart />
        </div>
        <div className="card p-6">
          <SectionTitle title="Channel mix" sub="Where customers reach you" />
          <ChannelDonut />
        </div>
      </div>

      {/* People + topics */}
      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="card p-6 xl:col-span-1">
          <SectionTitle title="Waiting for you" sub="Handed over by the AI" href="/inbox" link="Inbox" />
          <ul className="space-y-1">
            {queue.map((q) => (
              <li key={q.name}>
                <Link href="/inbox" className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-raised">
                  <div className="relative">
                    <Avatar name={q.name} size={42} />
                    <span className="absolute -bottom-1 -right-1 rounded-lg ring-2 ring-surface">
                      <ChannelBadge type={q.channel} box={18} />
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{q.name}</p>
                    <p className="truncate text-xs text-muted">{q.topic}</p>
                  </div>
                  <span className={`flex items-center gap-1 text-xs font-medium ${q.urgent ? "text-neg" : "text-muted"}`}>
                    <Clock size={12} /> {q.wait}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-6">
          <SectionTitle title="Trending topics" sub="What customers ask about most" href="/analytics" link="Analytics" />
          <ul className="space-y-5">
            {trending.map((t, i) => (
              <li key={t.topic} className="flex items-center gap-4">
                <span className="display flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-2xl text-brand">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{t.topic}</p>
                  <p className="truncate text-xs text-muted">{t.meta}</p>
                </div>
                <span className="text-xs font-semibold text-pos">{t.delta}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-border pt-4">
            <p className="eyebrow mb-3">Most asked</p>
            <ul className="space-y-2.5">
              {topTopics.slice(0, 3).map((t) => (
                <li key={t.topic}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-soft">{t.topic}</span>
                    <span className="font-semibold tabular-nums">{t.count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-raised-2">
                    <div className="h-full rounded-full bg-brand" style={{ width: `${(t.count / topTopics[0].count) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="card p-6">
          <SectionTitle title="Your team" sub="3 agents · 2 online" />
          <ul className="space-y-1">
            {team.map((m) => (
              <li key={m.name} className="flex items-center gap-3 rounded-xl p-2">
                <div className="relative">
                  <Avatar name={m.name} size={46} />
                  <span
                    className={`absolute bottom-0 right-0 h-3 w-3 rounded-full ring-2 ring-surface ${m.online ? "bg-pos" : "bg-muted"}`}
                  />
                </div>
                <div className="flex-1 leading-tight">
                  <p className="text-sm font-semibold">{m.name}</p>
                  <p className="text-xs text-muted">{m.role}</p>
                </div>
                <span className="text-xs text-muted">{m.online ? "Online" : "Away"}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 rounded-xl border border-border bg-raised p-4">
            <p className="text-sm font-semibold">Average handoff response</p>
            <p className="display mt-1 text-4xl tabular-nums">4m 12s</p>
            <p className="mt-1 text-xs text-muted">Down 31% from last week</p>
          </div>
        </div>
      </div>
    </>
  );
}
