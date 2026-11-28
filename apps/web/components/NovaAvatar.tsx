"use client";

import { RefObject, useEffect, useRef } from "react";
import { REST, Shape } from "@/lib/visemes";

/* Holographic AI assistant, drawn entirely in SVG.
   - Lips: driven every frame by `getMouth` (open + width of the sound being spoken).
   - Eyes: both irises move together; they follow the pointer, make small saccades and blink. */

const EYE_R = "M-14,2 C-8,-9 6,-11 15,-4 C9,7 -7,9 -14,2Z";
const EYE_L = "M14,2 C8,-9 -6,-11 -15,-4 C-9,7 7,9 14,2Z";

const stars = [
  [38, 60, 1.1], [70, 150, 0.8], [352, 84, 1.2], [330, 170, 0.8], [58, 262, 0.9], [346, 286, 1],
  [96, 36, 0.7], [300, 40, 0.8], [24, 340, 0.8], [378, 360, 0.9], [150, 22, 0.6], [262, 18, 0.7],
];
const sparkles = [
  [168, 150, 0.9], [232, 146, 0.8], [182, 214, 0.7], [224, 222, 0.8], [158, 204, 0.7], [244, 200, 0.7],
  [200, 132, 0.8], [190, 300, 0.7], [212, 312, 0.7], [176, 236, 0.6], [150, 380, 0.8], [252, 392, 0.8],
  [120, 420, 0.7], [284, 428, 0.7], [200, 372, 0.9],
];

function Eye({ side, irisRef, lidRef }: { side: "l" | "r"; irisRef: RefObject<SVGGElement | null>; lidRef: RefObject<SVGGElement | null> }) {
  const cx = side === "l" ? 173 : 227;
  const shape = side === "l" ? EYE_L : EYE_R;
  const lash = side === "l" ? "M14,2.5 C8,-9.5 -6,-11.5 -15,-4.5 L-19,-8" : "M-14,2.5 C-8,-9.5 6,-11.5 15,-4.5 L19,-8";
  const crease = side === "l" ? "M11,-9 C4,-15 -8,-16 -15,-10" : "M-11,-9 C-4,-15 8,-16 15,-10";
  return (
    <g transform={`translate(${cx},184) scale(1.28)`}>
      <g ref={lidRef}>
        <clipPath id={`nova-eye-${side}`}>
          <path d={shape} />
        </clipPath>
        <path d={shape} fill="#eefaff" opacity="0.95" />
        <g clipPath={`url(#nova-eye-${side})`}>
          <g ref={irisRef}>
            <circle r="8.6" fill="url(#nova-iris)" />
            <circle r="8.2" fill="none" stroke="#0b3aa0" strokeWidth="1" opacity="0.7" />
            <circle r="3.3" fill="#061a5c" />
            <circle cx="-2.6" cy="-2.8" r="1.7" fill="#fff" />
            <circle cx="2.6" cy="2.4" r="0.8" fill="#dff6ff" opacity="0.8" />
          </g>
          <path d="M-16,-12 H16 V-6.5 C6,-10 -6,-10 -16,-6.5Z" fill="#1d4fb8" opacity="0.22" />
        </g>
        <path d={lash} fill="none" stroke="#0a2a86" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path d={crease} fill="none" stroke="#3b78dc" strokeWidth="1" opacity="0.55" strokeLinecap="round" />
    </g>
  );
}

export default function NovaAvatar({
  getMouth,
  className,
}: {
  getMouth: RefObject<((now: number) => Shape) | null>;
  className?: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const browsRef = useRef<SVGGElement>(null);
  const irisL = useRef<SVGGElement>(null);
  const irisR = useRef<SVGGElement>(null);
  const lidL = useRef<SVGGElement>(null);
  const lidR = useRef<SVGGElement>(null);
  const upperRef = useRef<SVGPathElement>(null);
  const lowerRef = useRef<SVGPathElement>(null);
  const innerRef = useRef<SVGPathElement>(null);
  const clipRef = useRef<SVGPathElement>(null);
  const teethRef = useRef<SVGRectElement>(null);
  const tongueRef = useRef<SVGEllipseElement>(null);
  const shineRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    let raf = 0;
    const cur = { open: 0, width: REST.width };
    const gaze = { x: 0, y: 0 };
    const goal = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0, at: -1e9 };
    let nextSaccade = 0;
    let nextBlink = 1800;
    let blinkStart = -1e9;

    const onMove = (e: PointerEvent) => {
      const r = svgRef.current?.getBoundingClientRect();
      if (!r) return;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.36; // eye line
      pointer.x = Math.max(-1, Math.min(1, (e.clientX - cx) / (r.width * 1.4)));
      pointer.y = Math.max(-1, Math.min(1, (e.clientY - cy) / (r.height * 1.1)));
      pointer.at = performance.now();
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const f = (n: number) => n.toFixed(2);

    const tick = (t: number) => {
      /* ---- mouth ---- */
      const target = getMouth.current?.(t) ?? REST;
      cur.open += (target.open - cur.open) * 0.4;
      cur.width += (target.width - cur.width) * 0.32;
      const w = 15 + cur.width * 4.2;
      const o = Math.max(0, cur.open) * 11.5;
      const lift = Math.max(0, cur.width) * 0.9; // corners rise a little on spread sounds
      const yu = 0.5 - o * 0.09; // bottom edge of the upper lip (centre)
      const yl = yu + o; // top edge of the lower lip (centre)
      const yb = yl + 6.4 - cur.width * 0.6; // bottom of the lower lip
      const c = -lift;
      upperRef.current?.setAttribute(
        "d",
        `M${f(-w)},${f(c)} C${f(-w * 0.55)},${f(-4.4)} ${f(-w * 0.26)},${f(-6.8)} 0,${f(-4.3)} C${f(w * 0.26)},${f(-6.8)} ${f(w * 0.55)},${f(-4.4)} ${f(w)},${f(c)} Q0,${f(2 * yu - c)} ${f(-w)},${f(c)}Z`,
      );
      lowerRef.current?.setAttribute(
        "d",
        `M${f(-w)},${f(c)} Q0,${f(2 * yl - c)} ${f(w)},${f(c)} Q0,${f(2 * yb - c)} ${f(-w)},${f(c)}Z`,
      );
      const inner = `M${f(-w + 1.2)},${f(c)} Q0,${f(2 * yu - c)} ${f(w - 1.2)},${f(c)} Q0,${f(2 * yl - c)} ${f(-w + 1.2)},${f(c)}Z`;
      innerRef.current?.setAttribute("d", inner);
      clipRef.current?.setAttribute("d", inner);
      if (teethRef.current) {
        teethRef.current.setAttribute("x", f(-w * 0.72));
        teethRef.current.setAttribute("width", f(w * 1.44));
        teethRef.current.setAttribute("y", f(yu - 1));
        teethRef.current.setAttribute("height", f(Math.min(4, 1 + o * 0.42)));
        teethRef.current.setAttribute("opacity", o > 1.6 ? "0.95" : "0");
      }
      if (tongueRef.current) {
        tongueRef.current.setAttribute("cy", f(yl + 0.5));
        tongueRef.current.setAttribute("rx", f(w * 0.55));
        tongueRef.current.setAttribute("ry", f(Math.max(0.1, o * 0.42)));
      }
      shineRef.current?.setAttribute("d", `M${f(-w * 0.4)},${f(yl + 2.6)} Q0,${f(yl + 4.4)} ${f(w * 0.4)},${f(yl + 2.6)}`);

      /* ---- eyes ---- */
      const tracking = t - pointer.at < 3500;
      if (t > nextSaccade) {
        if (tracking) {
          goal.x = pointer.x;
          goal.y = pointer.y;
        } else if (Math.random() < 0.45) {
          goal.x = 0;
          goal.y = 0;
        } else {
          goal.x = (Math.random() - 0.5) * 1.1;
          goal.y = (Math.random() - 0.5) * 0.6;
        }
        nextSaccade = t + (tracking ? 120 : 900 + Math.random() * 2400);
        // people usually blink on larger gaze shifts
        if (Math.hypot(goal.x - gaze.x, goal.y - gaze.y) > 0.7 && t - blinkStart > 600) blinkStart = t;
      }
      gaze.x += (goal.x - gaze.x) * 0.24;
      gaze.y += (goal.y - gaze.y) * 0.24;
      const ix = gaze.x * 4.4;
      const iy = gaze.y * 2.6;
      irisL.current?.setAttribute("transform", `translate(${f(ix)},${f(iy)})`);
      irisR.current?.setAttribute("transform", `translate(${f(ix)},${f(iy)})`);

      if (t > nextBlink) {
        blinkStart = t;
        nextBlink = t + (Math.random() < 0.15 ? 300 : 2400 + Math.random() * 3200);
      }
      const p = (t - blinkStart) / 150;
      const closed = p >= 0 && p <= 1 ? Math.sin(Math.PI * p) : 0;
      const lid = `scale(1,${f(1 - 0.93 * closed)})`;
      lidL.current?.setAttribute("transform", lid);
      lidR.current?.setAttribute("transform", lid);

      /* ---- head + brows ---- */
      const rot = Math.sin(t / 2300) * 0.7 + gaze.x * 1.3;
      const bob = Math.sin(t / 1700) * 1.1 + cur.open * 0.9;
      headRef.current?.setAttribute("transform", `rotate(${f(rot)} 200 300) translate(0,${f(bob)})`);
      browsRef.current?.setAttribute("transform", `translate(0,${f(-cur.open * 1.3 - Math.max(0, -gaze.y) * 1.2)})`);

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [getMouth]);

  return (
    <svg ref={svgRef} viewBox="0 0 400 500" className={className} role="img" aria-label="Nova, your AI assistant">
      <defs>
        <radialGradient id="nova-bg" cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor="#12307f" />
          <stop offset="55%" stopColor="#0a1548" />
          <stop offset="100%" stopColor="#050a24" />
        </radialGradient>
        <linearGradient id="nova-skin" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#cdeeff" />
          <stop offset="50%" stopColor="#86c2fb" />
          <stop offset="100%" stopColor="#4a8cea" />
        </linearGradient>
        <radialGradient id="nova-cheek" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="nova-hair" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#d9f3ff" />
          <stop offset="35%" stopColor="#7cc4ff" />
          <stop offset="100%" stopColor="#2a66d8" />
        </linearGradient>
        <linearGradient id="nova-hair-back" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#8fd0ff" stopOpacity="0.85" />
          <stop offset="60%" stopColor="#3f8cf0" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#2a66d8" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="nova-body" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#16348f" />
          <stop offset="100%" stopColor="#070f38" />
        </linearGradient>
        <linearGradient id="nova-neck" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#5c9df0" />
          <stop offset="100%" stopColor="#1b3f9f" />
        </linearGradient>
        <radialGradient id="nova-iris" cx="42%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#d6fbff" />
          <stop offset="45%" stopColor="#43b4ff" />
          <stop offset="100%" stopColor="#0c3aa6" />
        </radialGradient>
        <linearGradient id="nova-fade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0.78" stopColor="#fff" />
          <stop offset="0.95" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="nova-body-mask">
          <rect width="400" height="500" fill="url(#nova-fade)" />
        </mask>
        <filter id="nova-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="nova-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <clipPath id="nova-mouth-clip">
          <path ref={clipRef} />
        </clipPath>
        <pattern id="nova-scan" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="1" fill="#bfe9ff" opacity="0.03" />
        </pattern>
      </defs>

      {/* backdrop */}
      <rect width="400" height="500" fill="url(#nova-bg)" />
      {stars.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#bfe6ff">
          <animate attributeName="opacity" values="0.2;0.9;0.2" dur={`${2.4 + (i % 5) * 0.7}s`} begin={`${i * 0.3}s`} repeatCount="indefinite" />
        </circle>
      ))}
      <line x1="200" y1="0" x2="200" y2="40" stroke="#5db8ff" strokeWidth="1" opacity="0.5" />

      {/* halo */}
      <circle cx="200" cy="205" r="172" fill="none" stroke="#4aa8ff" strokeWidth="1.2" opacity="0.55" />
      <g opacity="0.7">
        <path d="M52,118 A186,186 0 0 1 150,26" fill="none" stroke="#7fd4ff" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M250,26 A186,186 0 0 1 348,118" fill="none" stroke="#7fd4ff" strokeWidth="1.6" strokeLinecap="round" />
        <animateTransform attributeName="transform" type="rotate" from="0 200 205" to="360 200 205" dur="60s" repeatCount="indefinite" />
      </g>
      <circle cx="200" cy="205" r="158" fill="none" stroke="#3f8cf0" strokeWidth="0.8" strokeDasharray="2 7" opacity="0.5" />

      {/* platform */}
      <ellipse cx="200" cy="474" rx="70" ry="12" fill="#5fc4ff" filter="url(#nova-soft)" opacity="0.7" />
      <ellipse cx="200" cy="474" rx="96" ry="13" fill="none" stroke="#3f9bff" strokeWidth="1.2" opacity="0.6" />
      <ellipse cx="200" cy="474" rx="64" ry="8.5" fill="none" stroke="#8fdcff" strokeWidth="1.4" />
      <ellipse cx="200" cy="474" rx="30" ry="4" fill="#e6faff">
        <animate attributeName="opacity" values="0.7;1;0.7" dur="2.6s" repeatCount="indefinite" />
      </ellipse>

      <g filter="url(#nova-glow)">
        {/* body */}
        <g mask="url(#nova-body-mask)">
          <path
            d="M132,330 C118,348 72,356 46,386 C30,406 26,446 30,500 L370,500 C374,446 370,406 354,386 C328,356 282,348 268,330 Z"
            fill="url(#nova-body)"
            stroke="#5fbfff"
            strokeWidth="1.3"
          />
          <g fill="none" stroke="#6cc7ff" strokeWidth="1" opacity="0.75" strokeLinecap="round">
            <path d="M200,356 V500" />
            <path d="M168,338 C176,372 192,392 200,412 C208,392 224,372 232,338" />
            <path d="M110,372 C146,394 182,432 196,500" />
            <path d="M290,372 C254,394 218,432 204,500" />
            <path d="M74,440 C110,446 150,470 166,500" opacity="0.6" />
            <path d="M326,440 C290,446 250,470 234,500" opacity="0.6" />
          </g>
          <g fill="none" stroke="#9fe2ff" strokeWidth="1.5">
            <circle cx="62" cy="418" r="9.5" />
            <circle cx="338" cy="418" r="9.5" />
          </g>
          <circle cx="62" cy="418" r="3.4" fill="#c9f1ff" />
          <circle cx="338" cy="418" r="3.4" fill="#c9f1ff" />
        </g>

        <g ref={headRef}>
          {/* hair behind */}
          <path
            d="M200,44 C118,40 88,108 94,192 C98,262 82,334 66,404 C62,424 78,436 98,430 L134,304 H266 L302,430 C322,436 338,424 334,404 C318,334 302,262 306,192 C312,108 282,40 200,44 Z"
            fill="url(#nova-hair-back)"
          />
          <g fill="none" stroke="#c9eeff" strokeWidth="0.9" opacity="0.5" strokeLinecap="round">
            <path d="M106,200 C102,272 92,342 78,412" />
            <path d="M116,214 C114,284 106,352 94,420" />
            <path d="M294,200 C298,272 308,342 322,412" />
            <path d="M284,214 C286,284 294,352 306,420" />
          </g>

          {/* neck */}
          <path d="M173,256 L170,334 C182,348 218,348 230,334 L227,256 Z" fill="url(#nova-neck)" stroke="#8fd3ff" strokeWidth="0.9" />
          <g fill="none" stroke="#bfe9ff" strokeWidth="0.8" opacity="0.6">
            <path d="M188,284 V338" />
            <path d="M200,290 V344" />
            <path d="M212,284 V338" />
          </g>
          <path d="M173,262 C186,282 214,282 227,262 L227,274 C214,292 186,292 173,274Z" fill="#0f2f8a" opacity="0.45" />

          {/* face */}
          <path
            d="M200,90 C157,90 137,128 137,172 C137,210 150,242 172,264 C184,276 193,281 200,281 C207,281 216,276 228,264 C250,242 263,210 263,172 C263,128 243,90 200,90 Z"
            fill="url(#nova-skin)"
            stroke="#e8f8ff"
            strokeWidth="0.8"
          />
          <path d="M137,172 C137,210 150,242 172,264 C156,236 150,196 154,150 C144,156 137,164 137,172Z" fill="#2f6fd8" opacity="0.3" />
          <path d="M263,172 C263,210 250,242 228,264 C244,236 250,196 246,150 C256,156 263,164 263,172Z" fill="#2f6fd8" opacity="0.3" />
          <ellipse cx="200" cy="128" rx="34" ry="20" fill="url(#nova-cheek)" />
          <ellipse cx="160" cy="216" rx="17" ry="12" fill="url(#nova-cheek)" />
          <ellipse cx="240" cy="216" rx="17" ry="12" fill="url(#nova-cheek)" />
          <path d="M150,236 C162,262 184,280 200,281 C216,280 238,262 250,236 C240,262 220,272 200,272 C180,272 160,262 150,236Z" fill="#3f7fe0" opacity="0.28" />

          {/* headphones */}
          {[0, 1].map((m) => (
            <g key={m} transform={m ? "translate(400,0) scale(-1,1)" : undefined}>
              <path d="M120,160 C102,172 102,216 120,228" fill="none" stroke="#8fdcff" strokeWidth="1.6" strokeLinecap="round" />
              <rect x="117" y="156" width="26" height="74" rx="13" fill="#1a4bb0" stroke="#a9e4ff" strokeWidth="1.3" />
              <rect x="123" y="166" width="14" height="54" rx="7" fill="#0c2a7e" stroke="#6cc7ff" strokeWidth="1" />
              <circle cx="130" cy="193" r="3" fill="#c9f1ff" />
            </g>
          ))}

          {/* hair in front */}
          {[0, 1].map((m) => (
            <g key={m} transform={m ? "translate(400,0) scale(-1,1)" : undefined}>
              <path
                d="M200,60 C156,52 118,82 114,134 C112,160 114,182 120,200 C124,160 140,126 170,108 C184,100 194,95 200,92 Z"
                fill="url(#nova-hair)"
                opacity="0.94"
              />
              <path
                d="M121,226 C112,276 108,330 94,380 C90,398 104,402 112,388 C128,342 138,296 141,246 C134,242 126,234 121,226 Z"
                fill="url(#nova-hair)"
                opacity="0.72"
              />
              <g fill="none" stroke="#eaf9ff" strokeWidth="0.9" opacity="0.6" strokeLinecap="round">
                <path d="M196,66 C160,66 130,92 122,138" />
                <path d="M198,76 C168,80 142,102 130,138" />
                <path d="M126,246 C120,296 112,340 102,380" />
              </g>
            </g>
          ))}
          <path d="M200,58 V92" stroke="#ff8fd0" strokeWidth="1.6" strokeLinecap="round" opacity="0.9" />
          <circle cx="200" cy="64" r="2.2" fill="#ff9fd8" />

          {/* brows */}
          <g ref={browsRef} fill="none" stroke="#2c62c8" strokeWidth="2.3" strokeLinecap="round" opacity="0.85">
            <path d="M211,160 C222,151 239,150 251,158" />
            <path d="M189,160 C178,151 161,150 149,158" />
          </g>

          {/* eyes */}
          <Eye side="l" irisRef={irisL} lidRef={lidL} />
          <Eye side="r" irisRef={irisR} lidRef={lidR} />

          {/* nose */}
          <g fill="none" stroke="#3f7fe0" strokeLinecap="round" opacity="0.65">
            <path d="M203,196 C204,210 206,220 205,226" strokeWidth="1.1" />
            <path d="M193,229 C197,233.5 203,233.5 207,229" strokeWidth="1.3" />
          </g>
          <path d="M199,200 V222" stroke="#fff" strokeWidth="1.4" opacity="0.5" strokeLinecap="round" />

          {/* mouth */}
          <g transform="translate(200,250)">
            <path ref={innerRef} fill="#081245" />
            <g clipPath="url(#nova-mouth-clip)">
              <ellipse ref={tongueRef} cx="0" rx="8" ry="1" fill="#7a62d8" />
              <rect ref={teethRef} rx="1.2" fill="#f2fbff" />
            </g>
            <path ref={upperRef} fill="#8e84e6" stroke="#6b61c8" strokeWidth="0.5" />
            <path ref={lowerRef} fill="#a99df2" stroke="#6b61c8" strokeWidth="0.5" />
            <path ref={shineRef} fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
          </g>

          {/* holographic sparkles */}
          {sparkles.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#fff">
              <animate attributeName="opacity" values="0.15;0.95;0.15" dur={`${1.8 + (i % 4) * 0.6}s`} begin={`${i * 0.25}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </g>
      </g>

      {/* scanlines */}
      <rect width="400" height="500" fill="url(#nova-scan)" pointerEvents="none" />
    </svg>
  );
}
