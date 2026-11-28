"use client";

import { ConversationProvider, useConversation } from "@elevenlabs/react";
import { Mic, Square } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { dashboardBrief, spokenOverview } from "@/lib/brief";
import { estimateTiming, REST, Shape, SpeechTimeline } from "@/lib/visemes";
import NovaAvatar from "./NovaAvatar";

type Mode = "idle" | "connecting" | "live" | "demo";

const GREETING = "Good morning, Kemi. How can I help you today?";

const prompts = [
  { label: "Brief me", text: "Give me a quick overview of my dashboard." },
  { label: "Who needs me?", text: "Which conversations are waiting for a human right now?" },
  { label: "Refund trend", text: "What is happening with refund questions?" },
];

/** Splits text into sentences with their starting character offsets. */
function sentences(text: string) {
  const out: { start: number; text: string }[] = [];
  const re = /[^.!?]+[.!?]*\s*/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) out.push({ start: m.index, text: m[0].trim() });
  return out;
}

function NovaStageInner() {
  const [mode, setMode] = useState<Mode>("idle");
  const [caption, setCaption] = useState(GREETING);
  const [you, setYou] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [demoSpeaking, setDemoSpeaking] = useState(false);

  const timeline = useRef(new SpeechTimeline());
  const demoSentences = useRef<{ start: number; text: string }[]>([]);
  const demoSentenceIdx = useRef(-1);
  const waveRef = useRef<HTMLDivElement>(null);
  const getMouth = useRef<((now: number) => Shape) | null>(null);

  const conversation = useConversation({
    onConnect: () => setMode("live"),
    onDisconnect: () => {
      timeline.current.clear();
      setMode("idle");
    },
    onError: (msg: unknown) => {
      setNotice(typeof msg === "string" ? msg : "The voice connection failed. Check your agent settings.");
      setMode("idle");
    },
    onMessage: ({ message, source }: { message: string; source: string }) => {
      if (source === "user") setYou(message);
      else setCaption(message);
    },
    onInterruption: () => timeline.current.clear(),
    // ElevenLabs sends the exact start time of every character as each audio chunk begins playing.
    onAudioAlignmentPlayback: ({ alignment }) => {
      timeline.current.add(alignment.chars, alignment.char_start_times_ms, alignment.char_durations_ms, performance.now());
    },
  });

  const speaking = mode === "live" ? conversation.isSpeaking : demoSpeaking;
  const state = useRef({ mode, speaking });
  state.current = { mode, speaking };

  /* Called by the avatar every frame: which mouth shape is being spoken right now? */
  getMouth.current = (now: number) => {
    const { mode: m, speaking: s } = state.current;
    const hit = timeline.current.sample(now);
    const vol = m === "live" ? conversation.getOutputVolume() : s ? 1 : 0;

    // audio meter beside the mic
    const bars = Array.from(waveRef.current?.querySelectorAll("span") ?? []) as HTMLElement[];
    const level = m === "live" ? (s ? vol : conversation.getInputVolume()) : s ? 0.35 + 0.3 * Math.abs(Math.sin(now / 110)) : 0;
    bars.forEach((b, i) => {
      b.style.height = `${4 + Math.min(1, level * 2.2) * 22 * (0.55 + 0.45 * Math.sin(now / 130 + i * 1.3))}px`;
    });

    if (m === "demo" && hit) {
      const list = demoSentences.current;
      let k = 0;
      while (k + 1 < list.length && list[k + 1].start <= hit.index) k++;
      if (k !== demoSentenceIdx.current && list[k]) {
        demoSentenceIdx.current = k;
        setCaption(list[k].text);
      }
    }

    if (hit && s) {
      // exact sound from the timeline; loudness scales how far the jaw opens
      const gain = m === "live" ? Math.max(0.4, Math.min(1.15, 0.4 + vol * 2.4)) : 1;
      return { open: hit.shape.open * gain, width: hit.shape.width };
    }
    if (m === "live" && s && vol > 0.03) {
      // no timing data (e.g. WebRTC): fall back to the audio itself. Bright sound = spread lips, dark = rounded.
      const data = conversation.getOutputByteFrequencyData();
      let sum = 0;
      let weighted = 0;
      for (let i = 0; i < data.length; i++) {
        sum += data[i];
        weighted += data[i] * i;
      }
      const centroid = sum ? weighted / sum / data.length : 0.25;
      return { open: Math.min(1, vol * 2.6), width: Math.max(-0.8, Math.min(0.9, (centroid - 0.28) * 5)) };
    }
    return REST;
  };

  useEffect(
    () => () => {
      window.speechSynthesis?.cancel();
    },
    [],
  );

  const speakDemo = useCallback((text: string) => {
    const synth = window.speechSynthesis;
    if (!synth) {
      setNotice("This browser has no speech support. Connect an ElevenLabs agent for voice.");
      setMode("idle");
      return;
    }
    synth.cancel();
    const rate = 1;
    const u = new SpeechSynthesisUtterance(text);
    u.rate = rate;
    const voice = synth.getVoices().find((v) => /Samantha|Google UK English Female|Jenny|Aria|Zira|Karen/i.test(v.name));
    if (voice) u.voice = voice;

    const est = estimateTiming(text, rate);
    demoSentences.current = sentences(text);
    demoSentenceIdx.current = -1;
    u.onstart = () => {
      timeline.current.clear();
      timeline.current.add(est.chars, est.starts, est.durs, performance.now());
      setDemoSpeaking(true);
    };
    // The browser reports each word as it is spoken; re-anchor so the lips never drift from the audio.
    u.onboundary = (e) => timeline.current.resync(e.charIndex, performance.now());
    u.onend = () => {
      timeline.current.clear();
      setDemoSpeaking(false);
      setMode("idle");
    };
    u.onerror = u.onend;
    setMode("demo");
    synth.speak(u);
  }, []);

  async function start(firstPrompt?: string) {
    setNotice(null);
    setYou(null);
    setMode("connecting");
    try {
      const cfg = await fetch("/api/voice/session", { method: "POST" }).then((r) => r.json());

      if (!cfg.configured) {
        setNotice("Demo voice. Add your ElevenLabs agent ID to .env.local to use your agent.");
        speakDemo(spokenOverview());
        return;
      }
      if (cfg.error) throw new Error(cfg.error);

      await navigator.mediaDevices.getUserMedia({ audio: true });
      const dynamicVariables = { owner_name: "Kemi", dashboard_summary: dashboardBrief() };
      // WebSocket is used on purpose: it is the transport that delivers per-character timing for lip-sync.
      if (cfg.signedUrl) {
        await conversation.startSession({ signedUrl: cfg.signedUrl, connectionType: "websocket", dynamicVariables });
      } else {
        await conversation.startSession({ agentId: cfg.agentId, connectionType: "websocket", dynamicVariables });
      }
      conversation.sendContextualUpdate(dashboardBrief());
      conversation.sendUserMessage(firstPrompt ?? "Give me a quick overview of my dashboard.");
    } catch (e) {
      setMode("idle");
      setNotice(
        e instanceof Error && /denied|permission|NotAllowed/i.test(e.name + e.message)
          ? "Microphone access was blocked. Allow the microphone in your browser to talk to Nova."
          : e instanceof Error
            ? e.message
            : "Could not start the voice session.",
      );
    }
  }

  async function stop() {
    window.speechSynthesis?.cancel();
    timeline.current.clear();
    setDemoSpeaking(false);
    if (mode === "live") await conversation.endSession();
    setMode("idle");
  }

  async function ask(text: string) {
    if (mode === "live") {
      setYou(text);
      conversation.sendUserMessage(text);
    } else if (mode === "idle") {
      await start(text);
    }
  }

  const active = mode !== "idle";
  const status =
    mode === "connecting"
      ? "Connecting…"
      : speaking
        ? "Speaking…"
        : mode === "live"
          ? "Listening…"
          : "Tap to speak";

  return (
    <div className="flex flex-col items-center">
      {/* Hologram stage (always dark, in both themes) */}
      <div className="relative w-full max-w-[330px] overflow-hidden rounded-[28px] border border-[#2b4fb0]/60 bg-[#050a24] shadow-[0_30px_60px_-30px_rgba(10,30,110,0.75)]">
        <p className="absolute inset-x-0 top-3.5 z-10 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7fc8ff]">
          AI assistant
        </p>
        <NovaAvatar getMouth={getMouth} className="block w-full" />
        <div className="relative -mt-9 px-3.5 pb-3.5">
          <div className="rounded-2xl rounded-tr-md border border-[#3f6fe0]/60 bg-[#0a1440]/95 px-4 py-3 text-left shadow-[0_0_24px_-6px_rgba(80,150,255,0.5)]">
            {you && <p className="mb-1 truncate text-[11px] text-[#7f9ad8]">You: {you}</p>}
            <p className="line-clamp-4 text-[14.5px] leading-relaxed text-[#e6f1ff]" aria-live="polite">
              {caption}
            </p>
          </div>
        </div>
      </div>

      {/* Mic */}
      <div className="mt-5 flex items-center gap-4">
        <div ref={waveRef} className="contents">
          <div className="mic-wave flex h-8 w-14 items-center justify-end gap-[3px]" aria-hidden>
            {Array.from({ length: 5 }, (_, i) => (
              <span key={i} style={{ height: 4 }} />
            ))}
          </div>
          <button
            onClick={() => (active ? stop() : start())}
            aria-label={active ? "End conversation" : "Talk to Nova"}
            className={`relative flex h-16 w-16 items-center justify-center rounded-full text-white transition active:scale-95 ${
              active
                ? "bg-[#e11d48] shadow-[0_0_0_6px_rgba(225,29,72,0.15)]"
                : "bg-[radial-gradient(circle_at_35%_30%,#7fd4ff,#3f6fe0_55%,#6d3fe0)] shadow-[0_0_0_6px_rgba(80,140,255,0.16),0_10px_30px_-8px_rgba(80,120,255,0.7)]"
            }`}
          >
            {active ? <Square size={20} fill="currentColor" /> : <Mic size={24} />}
          </button>
          <div className="mic-wave flex h-8 w-14 items-center gap-[3px]" aria-hidden>
            {Array.from({ length: 5 }, (_, i) => (
              <span key={i} style={{ height: 4 }} />
            ))}
          </div>
        </div>
      </div>
      <p className="mt-2.5 text-sm font-medium">{status}</p>
      {notice && <p className="mt-1 max-w-[320px] text-center text-xs text-warn">{notice}</p>}

      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {prompts.map((p) => (
          <button
            key={p.label}
            onClick={() => ask(p.text)}
            disabled={mode === "connecting" || mode === "demo"}
            className="tile !rounded-full px-3.5 py-1.5 text-xs font-medium text-soft disabled:opacity-50"
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function NovaStage() {
  return (
    <ConversationProvider>
      <NovaStageInner />
    </ConversationProvider>
  );
}
