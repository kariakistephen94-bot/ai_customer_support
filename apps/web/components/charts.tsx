import { channelMeta, channelShare, volume } from "@/lib/data";

export function VolumeChart() {
  const w = 640;
  const h = 240;
  const padL = 36;
  const padB = 28;
  const padT = 12;
  const max = 800;
  const bw = 28;
  const step = (w - padL) / volume.length;
  const y = (v: number) => padT + (h - padB - padT) * (1 - v / max);
  const ticks = [0, 200, 400, 600, 800];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Daily conversations handled by AI and by humans">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={padL} x2={w} y1={y(t)} y2={y(t)} style={{ stroke: "var(--border)" }} strokeDasharray={t ? "3 4" : undefined} />
          <text x={padL - 8} y={y(t) + 4} textAnchor="end" fontSize="11" style={{ fill: "var(--muted)" }}>
            {t}
          </text>
        </g>
      ))}
      {volume.map((v, i) => {
        const x = padL + i * step + (step - bw) / 2;
        const total = v.ai + v.human;
        return (
          <g key={v.d}>
            <rect x={x} y={y(v.ai)} width={bw} height={y(0) - y(v.ai)} rx="7" style={{ fill: "var(--brand)" }} />
            <rect
              x={x}
              y={y(total)}
              width={bw}
              height={Math.max(0, y(v.ai) - y(total) - 3)}
              rx="7"
              style={{ fill: "color-mix(in srgb, var(--brand) 28%, transparent)" }}
            />
            <text x={x + bw / 2} y={h - 8} textAnchor="middle" fontSize="11" style={{ fill: "var(--muted)" }}>
              {v.d}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function ChannelDonut() {
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex items-center gap-6">
      <svg width="140" height="140" viewBox="0 0 140 140" className="shrink-0 -rotate-90" role="img" aria-label="Share of conversations by channel">
        <circle cx="70" cy="70" r={r} fill="none" style={{ stroke: "var(--raised-2)" }} strokeWidth="16" />
        {channelShare.map((s) => {
          const len = (s.value / 100) * c;
          const el = (
            <circle
              key={s.type}
              cx="70"
              cy="70"
              r={r}
              fill="none"
              stroke={channelMeta[s.type].color}
              strokeWidth="16"
              strokeDasharray={`${len - 3} ${c - len + 3}`}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return el;
        })}
      </svg>
      <ul className="flex-1 space-y-2.5">
        {channelShare.map((s) => (
          <li key={s.type} className="flex items-center gap-2.5 text-sm">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: channelMeta[s.type].color }} />
            <span className="flex-1 text-soft">{channelMeta[s.type].label}</span>
            <span className="font-semibold tabular-nums">{s.value}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
