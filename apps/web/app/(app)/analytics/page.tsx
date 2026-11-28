import { Calendar } from "lucide-react";
import { Button, PageHeader } from "@/components/ui";
import { ChannelDonut, VolumeChart } from "@/components/charts";
import { topTopics } from "@/lib/data";

const kpis = [
  ["Hours saved", "312h", "Equivalent to 2 full-time agents"],
  ["Escalation rate", "17.4%", "Down from 24% last month"],
  ["Avg. resolution time", "3m 12s", "AI-only conversations"],
  ["Cost per conversation", "₦38", "vs ₦610 with agents only"],
];

const hours = Array.from({ length: 7 }, (_, d) =>
  Array.from({ length: 12 }, (_, h) => Math.round(20 + 70 * Math.sin(((h + 2) / 12) * Math.PI) * (d < 5 ? 1 : 0.55) * (0.75 + ((d * 7 + h * 3) % 10) / 40)))
);

export default function AnalyticsPage() {
  return (
    <>
      <PageHeader title="Analytics" subtitle="Measure the impact of AI on your support team.">
        <Button variant="secondary">
          <Calendar size={15} /> Last 30 days
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(([l, v, n]) => (
          <div key={l} className="card p-5">
            <p className="text-sm font-medium text-muted">{l}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight">{v}</p>
            <p className="mt-1 text-xs text-muted">{n}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="card p-6 xl:col-span-2">
          <h2 className="font-semibold">AI vs human handled</h2>
          <p className="mb-4 text-sm text-muted">Daily conversations</p>
          <VolumeChart />
        </div>
        <div className="card p-6">
          <h2 className="font-semibold">By channel</h2>
          <p className="mb-5 text-sm text-muted">Share of conversations</p>
          <ChannelDonut />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="card p-6 xl:col-span-2">
          <h2 className="font-semibold">Busiest hours</h2>
          <p className="mb-5 text-sm text-muted">Incoming messages by day and hour</p>
          <div className="overflow-x-auto">
            <div className="grid min-w-[520px] grid-cols-[40px_repeat(12,1fr)] gap-1.5 text-[11px] text-muted">
              <span />
              {Array.from({ length: 12 }, (_, h) => (
                <span key={h} className="text-center">{8 + h}:00</span>
              ))}
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, di) => (
                <div key={d} className="contents">
                  <span className="flex items-center">{d}</span>
                  {hours[di].map((v, hi) => (
                    <span key={hi} className="h-7 rounded-md" style={{ background: `color-mix(in srgb, var(--brand) ${Math.round(Math.min(v, 100) * 0.85 + 6)}%, transparent)` }} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="card p-6">
          <h2 className="font-semibold">Top topics</h2>
          <p className="mb-4 text-sm text-muted">Most common intents</p>
          <ol className="space-y-3">
            {topTopics.map((t, i) => (
              <li key={t.topic} className="flex items-center gap-3 text-sm">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-raised-2 text-xs font-semibold text-muted">{i + 1}</span>
                <span className="flex-1">{t.topic}</span>
                <span className="font-semibold">{t.count}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}
