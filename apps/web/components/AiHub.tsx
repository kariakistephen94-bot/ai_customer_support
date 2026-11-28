import { BookOpenCheck, HeartPulse, Route, UserRoundCheck, Zap } from "lucide-react";
import { ChannelType } from "@/lib/data";
import { ChannelBadge } from "./ui";
import NovaStage from "./NovaStage";

const inputs: { type: ChannelType; name: string; today: string }[] = [
  { type: "whatsapp", name: "WhatsApp", today: "612 messages" },
  { type: "instagram", name: "Instagram", today: "318 messages" },
  { type: "facebook", name: "Messenger", today: "174 messages" },
  { type: "tiktok", name: "TikTok", today: "58 messages" },
  { type: "email", name: "Email", today: "122 messages" },
];

const outputs = [
  { name: "Instant answers", stat: "1,061 resolved", icon: Zap },
  { name: "Smart routing", stat: "148 routed", icon: Route },
  { name: "Human handoff", stat: "37 escalated", icon: UserRoundCheck },
  { name: "Knowledge match", stat: "91% coverage", icon: BookOpenCheck },
  { name: "Sentiment watch", stat: "4.7 satisfaction", icon: HeartPulse },
];

// Geometry: 5 rows down a 680px column; lines converge behind the hologram stage (y = 230).
const H = 680;
const GAP = 14;
const ROW = (H - GAP * 4) / 5;
const rowY = (i: number) => i * (ROW + GAP) + ROW / 2;
const W = 1000;
const CX = W / 2;
const CY = 230;
const REACH = 130;

function Connectors() {
  const left = inputs.map((_, i) => {
    const y = rowY(i);
    return `M0,${y} C${W * 0.22},${y} ${W * 0.2},${CY} ${CX - REACH},${CY}`;
  });
  const right = outputs.map((_, i) => {
    const y = rowY(i);
    return `M${CX + REACH},${CY} C${W * 0.8},${CY} ${W * 0.78},${y} ${W},${y}`;
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
      {[...left, ...right].map((d, i) => (
        <g key={i}>
          <path d={d} className="hub-line" />
          <path d={d} className="hub-flow" style={{ animationDelay: `${i * -0.55}s` }} />
        </g>
      ))}
    </svg>
  );
}

export default function AiHub() {
  return (
    <section className="card relative overflow-hidden p-6 lg:p-7">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">Automation hub</p>
          <h2 className="display mt-1 text-3xl leading-tight">Every channel, one AI teammate</h2>
        </div>
        <span className="flex items-center gap-2 rounded-full border border-border bg-raised px-3 py-1.5 text-xs text-soft">
          <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-pos" />
          Live · 1,284 messages today
        </span>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[230px_minmax(0,1fr)_230px] lg:gap-0">
        {/* inputs */}
        <ul className="order-2 flex flex-col lg:order-1 lg:h-[680px]" style={{ gap: GAP }}>
          {inputs.map((c) => (
            <li key={c.type} className="hub-node relative flex min-h-[64px] flex-1 items-center gap-3 px-3.5">
              <ChannelBadge type={c.type} box={38} />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-semibold">{c.name}</p>
                <p className="truncate text-xs text-muted">{c.today}</p>
              </div>
              <span className="hub-dot -right-[5px]" />
            </li>
          ))}
        </ul>

        {/* core: connectors sit behind the avatar */}
        <div className="relative order-1 lg:order-2 lg:h-[680px]">
          <div className="hidden lg:block">
            <Connectors />
          </div>
          <div className="relative z-10">
            <NovaStage />
          </div>
        </div>

        {/* outputs */}
        <ul className="order-3 flex flex-col lg:h-[680px]" style={{ gap: GAP }}>
          {outputs.map(({ name, stat, icon: Icon }) => (
            <li key={name} className="hub-node relative flex min-h-[64px] flex-1 items-center gap-3 px-3.5">
              <span className="hub-dot -left-[5px]" />
              <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px] bg-brand-soft text-brand">
                <Icon size={18} strokeWidth={1.9} />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-semibold">{name}</p>
                <p className="truncate text-xs text-muted">{stat}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
