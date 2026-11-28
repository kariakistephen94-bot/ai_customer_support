/** Mouth shape: open 0..1 (jaw), width -1 (rounded "oo") .. 1 (spread "ee"). */
export type Shape = { open: number; width: number };

export const REST: Shape = { open: 0, width: 0.12 };

const VOWELS: Record<string, Shape> = {
  a: { open: 0.95, width: 0.15 },
  e: { open: 0.5, width: 0.55 },
  i: { open: 0.3, width: 0.9 },
  o: { open: 0.72, width: -0.65 },
  u: { open: 0.3, width: -1 },
  y: { open: 0.3, width: 0.7 },
};

const CONSONANTS: Record<string, Shape> = {
  m: { open: 0, width: 0 },
  b: { open: 0, width: 0 },
  p: { open: 0, width: 0 },
  f: { open: 0.1, width: 0.25 },
  v: { open: 0.1, width: 0.25 },
  w: { open: 0.25, width: -1 },
  r: { open: 0.3, width: -0.35 },
  l: { open: 0.35, width: 0.3 },
  s: { open: 0.15, width: 0.6 },
  z: { open: 0.15, width: 0.6 },
  x: { open: 0.15, width: 0.6 },
  t: { open: 0.22, width: 0.35 },
  d: { open: 0.22, width: 0.35 },
  n: { open: 0.22, width: 0.35 },
  k: { open: 0.35, width: 0.1 },
  g: { open: 0.35, width: 0.1 },
  q: { open: 0.35, width: -0.4 },
  c: { open: 0.35, width: 0.1 },
  h: { open: 0.4, width: 0.1 },
  j: { open: 0.25, width: -0.3 },
};

const isLetter = (c: string | undefined) => !!c && /[a-z]/.test(c);

/** Mouth shape for the character at index i, using its neighbours for common English sounds. */
export function shapeFor(chars: string[], i: number): Shape {
  const c = (chars[i] ?? "").toLowerCase();
  const prev = (chars[i - 1] ?? "").toLowerCase();
  const next = (chars[i + 1] ?? "").toLowerCase();

  if (/[0-9]/.test(c)) return { open: 0.55, width: 0.2 };
  if (!isLetter(c)) return REST;

  // vowel pairs
  if (c === "o" && (next === "o" || prev === "o")) return VOWELS.u;
  if (c === "e" && (next === "e" || prev === "e" || next === "a")) return VOWELS.i;
  if (c === "o" && (next === "u" || next === "w")) return { open: 0.6, width: -0.4 };
  // silent final e ("have", "more")
  if (c === "e" && !isLetter(next) && isLetter(prev) && !(prev in VOWELS) && isLetter(chars[i - 2]?.toLowerCase())) {
    return { open: 0.15, width: 0.2 };
  }
  if (c in VOWELS) return VOWELS[c];

  // consonant pairs
  if ((c === "s" || c === "c") && next === "h") return { open: 0.25, width: -0.5 };
  if (c === "h" && (prev === "s" || prev === "c")) return { open: 0.25, width: -0.5 };
  if (c === "t" && next === "h") return { open: 0.2, width: 0.3 };
  if (c === "h" && prev === "t") return { open: 0.2, width: 0.3 };
  if (c === "c" && (next === "e" || next === "i")) return CONSONANTS.s;

  return CONSONANTS[c] ?? { open: 0.2, width: 0.2 };
}

type Segment = { offset: number; chars: string[]; starts: number[]; durs: number[]; shapes: Shape[] };

/** Character-level speech timeline. Each segment's times are relative to its `offset` (performance.now ms). */
export class SpeechTimeline {
  private segments: Segment[] = [];

  add(chars: string[], starts: number[], durs: number[], offset: number) {
    this.segments.push({ offset, chars, starts, durs, shapes: chars.map((_, i) => shapeFor(chars, i)) });
  }

  clear() {
    this.segments = [];
  }

  /** Re-anchor the latest segment so that character `index` is being spoken right now. */
  resync(index: number, now: number) {
    const s = this.segments[this.segments.length - 1];
    if (s && index >= 0 && index < s.starts.length) s.offset = now - s.starts[index];
  }

  /** Shape being spoken at `now`, plus the character index within the latest segment. */
  sample(now: number): { shape: Shape; index: number } | null {
    while (this.segments.length > 1) {
      const s = this.segments[0];
      const end = s.offset + s.starts[s.starts.length - 1] + s.durs[s.durs.length - 1];
      if (end < now) this.segments.shift();
      else break;
    }
    for (const s of this.segments) {
      const t = now - s.offset;
      if (t < 0) continue;
      const n = s.starts.length;
      if (!n || t > s.starts[n - 1] + s.durs[n - 1]) continue;
      // binary search for the active character
      let lo = 0;
      let hi = n - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (s.starts[mid] <= t) lo = mid;
        else hi = mid - 1;
      }
      return { shape: s.shapes[lo], index: lo };
    }
    return null;
  }
}

/** Rough per-character timing for a text-to-speech voice with no timing data (browser demo voice). */
export function estimateTiming(text: string, rate = 1) {
  const chars = Array.from(text);
  const starts: number[] = [];
  const durs: number[] = [];
  let t = 0;
  for (const ch of chars) {
    const c = ch.toLowerCase();
    let d = 58;
    if ("aeiou".includes(c)) d = 88;
    else if (c === " ") d = 45;
    else if (c === "," || c === ";" || c === ":") d = 240;
    else if (c === "." || c === "!" || c === "?") d = 400;
    else if (/[0-9]/.test(c)) d = 260;
    d /= rate;
    starts.push(t);
    durs.push(d);
    t += d;
  }
  return { chars, starts, durs };
}
