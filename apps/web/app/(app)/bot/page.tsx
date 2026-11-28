import { Bot, Send, ShieldCheck, UserRound } from "lucide-react";
import { Button, PageHeader } from "@/components/ui";

const rules = [
  { label: "Customer asks for a human", on: true },
  { label: "Negative sentiment detected", on: true },
  { label: "Refunds, payments or complaints", on: true },
  { label: "AI can't find an answer in the knowledge base", on: true },
  { label: "Conversation exceeds 10 messages", on: false },
];

function Toggle({ on }: { on: boolean }) {
  return (
    <span className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition ${on ? "bg-brand" : "bg-raised-2"}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface shadow transition ${on ? "left-[22px]" : "left-0.5"}`} />
    </span>
  );
}

export default function BotPage() {
  return (
    <>
      <PageHeader title="AI Assistant" subtitle="Shape how your assistant sounds and when it hands over to your team.">
        <Button variant="secondary">Discard</Button>
        <Button>Save changes</Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <div className="space-y-4 xl:col-span-3">
          <div className="card p-6">
            <h2 className="font-semibold">Identity</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="text-sm">
                <span className="mb-1.5 block font-medium text-soft">Assistant name</span>
                <input defaultValue="Nova" className="w-full rounded-xl border border-border px-3.5 py-2.5 outline-none focus:border-brand focus:ring-4 focus:ring-brand/20" />
              </label>
              <label className="text-sm">
                <span className="mb-1.5 block font-medium text-soft">Business hours</span>
                <input defaultValue="Mon–Sat, 9:00–17:00 WAT" className="w-full rounded-xl border border-border px-3.5 py-2.5 outline-none focus:border-brand focus:ring-4 focus:ring-brand/20" />
              </label>
            </div>
            <p className="mb-2 mt-5 text-sm font-medium text-soft">Tone of voice</p>
            <div className="flex flex-wrap gap-2">
              {["Friendly", "Professional", "Concise", "Playful"].map((t, i) => (
                <button
                  key={t}
                  className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                    i === 0 ? "border-brand bg-brand-soft text-brand" : "border-border text-soft hover:bg-raised"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <label className="mt-5 block text-sm">
              <span className="mb-1.5 block font-medium text-soft">Extra instructions</span>
              <textarea
                rows={4}
                defaultValue="Always mention free delivery on orders above ₦50,000. Never promise delivery dates for pre-order items."
                className="w-full resize-none rounded-xl border border-border px-3.5 py-2.5 leading-relaxed outline-none focus:border-brand focus:ring-4 focus:ring-brand/20"
              />
            </label>
          </div>

          <div className="card p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-brand" />
              <h2 className="font-semibold">Hand over to a human when…</h2>
            </div>
            <ul className="mt-4 divide-y divide-border">
              {rules.map((r) => (
                <li key={r.label} className="flex items-center justify-between py-3.5 text-sm">
                  <span className="text-soft">{r.label}</span>
                  <Toggle on={r.on} />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="card flex flex-col overflow-hidden xl:col-span-2">
          <div className="flex items-center gap-3 border-b border-border px-5 py-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-brand-ink">
              <Bot size={18} />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold">Test your assistant</p>
              <p className="text-xs text-muted">Preview with your current settings</p>
            </div>
          </div>
          <div className="flex-1 space-y-4 bg-raised p-5">
            <div className="flex gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-raised-2 text-muted">
                <UserRound size={14} />
              </span>
              <div className="rounded-2xl rounded-tl-md border border-border bg-raised-2 px-4 py-2.5 text-sm">
                How much is delivery to Lagos?
              </div>
            </div>
            <div className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-brand px-4 py-2.5 text-sm text-white">
                Hi there! Delivery within Lagos is ₦1,500 and arrives in 1-2 days. Plus, it's free on orders above ₦50,000 🎉
              </div>
            </div>
            <p className="text-center text-[11px] text-muted">Answer sourced from “Shipping & delivery policy”</p>
          </div>
          <div className="border-t border-border p-4">
            <div className="flex items-center gap-2 rounded-xl border border-border px-3 py-2">
              <input className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted" placeholder="Ask something…" />
              <button className="rounded-lg bg-brand p-2 text-white">
                <Send size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
