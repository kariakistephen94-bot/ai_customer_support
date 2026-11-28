"use client";

import { useState } from "react";
import { ChannelType } from "@/lib/data";
import { Mail } from "lucide-react";
import { FaFacebookMessenger, FaInstagram, FaTiktok, FaWhatsapp } from "react-icons/fa6";

/* Real portrait photos (placeholder service: randomuser.me). Swap for your own CDN later. */
const faces: Record<string, string> = {
  "Amara Okafor": "women/44",
  "Daniel Mensah": "men/32",
  "Sofia Alvarez": "women/65",
  "Tunde Bakare": "men/75",
  "Lena Fischer": "women/68",
  "Chidi Eze": "men/46",
  "Priya Nair": "women/26",
  "Kemi Adeyemi": "women/12",
  "Ife Balogun": "men/52",
  "Marcus Webb": "men/18",
  "James Carter": "men/22",
  "Ngozi Obi": "women/90",
};

export function faceUrl(name: string) {
  const id = faces[name];
  return id ? `https://randomuser.me/api/portraits/${id}.jpg` : null;
}

const palette = ["#0f6b5c", "#2563eb", "#b45309", "#be123c", "#7c3aed", "#0e7490"];

export function Avatar({ name, size = 36, ring = false }: { name: string; size?: number; ring?: boolean }) {
  const [broken, setBroken] = useState(false);
  const src = faceUrl(name);
  const initials = name
    .replace(/[^a-zA-Z ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();
  const color = palette[(name.charCodeAt(0) + name.length) % palette.length];
  const ringCls = ring ? "ring-2 ring-surface" : "";

  if (src && !broken) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className={`shrink-0 rounded-full bg-raised-2 object-cover ${ringCls}`}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold text-white ${ringCls}`}
      style={{ width: size, height: size, background: color, fontSize: size * 0.36 }}
    >
      {initials || "?"}
    </div>
  );
}

const brandTile: Record<ChannelType, string> = {
  whatsapp: "#25D366",
  instagram: "linear-gradient(45deg, #f9ce34 0%, #ee2a7b 50%, #6228d7 100%)",
  facebook: "linear-gradient(180deg, #00b2ff 0%, #006aff 100%)",
  tiktok: "#111111",
  email: "linear-gradient(180deg, #f6b73c 0%, #ea8a0b 100%)",
};

export function ChannelIcon({ type, size = 14 }: { type: ChannelType; size?: number }) {
  switch (type) {
    case "whatsapp":
      return <FaWhatsapp size={size} />;
    case "instagram":
      return <FaInstagram size={size} />;
    case "facebook":
      return <FaFacebookMessenger size={size} />;
    case "tiktok":
      return <FaTiktok size={size * 0.9} />;
    case "email":
      return <Mail size={size} strokeWidth={2.2} />;
  }
}

export function ChannelBadge({ type, box = 28 }: { type: ChannelType; box?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center text-white"
      style={{
        width: box,
        height: box,
        borderRadius: box * 0.28,
        background: brandTile[type],
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.18), 0 3px 8px -3px rgba(0,0,0,0.35)",
      }}
    >
      <ChannelIcon type={type} size={box * 0.56} />
    </span>
  );
}

export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="display text-4xl leading-none">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-muted">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

export function Button({
  children,
  variant = "primary",
  onClick,
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  onClick?: () => void;
}) {
  const cls =
    variant === "primary"
      ? "bg-brand text-brand-ink hover:opacity-90"
      : "border border-border bg-surface text-foreground hover:bg-raised";
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${cls}`}
    >
      {children}
    </button>
  );
}

export function Sparkline({ data, color = "var(--brand)" }: { data: number[]; color?: string }) {
  const w = 96;
  const h = 32;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * w,
    h - 4 - ((v - min) / (max - min || 1)) * (h - 8),
  ]);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
