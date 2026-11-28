import { Bell, Search } from "lucide-react";
import { Avatar } from "./ui";
import ThemeToggle from "./ThemeToggle";

export default function Topbar() {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b border-border bg-background/85 px-6 backdrop-blur lg:px-8">
      <div className="relative max-w-md flex-1">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        <input
          placeholder="Search conversations, customers, docs…"
          className="w-full rounded-xl border border-border bg-surface py-2 pl-10 pr-14 text-sm outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/15"
        />
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-border bg-raised px-1.5 py-0.5 text-[10px] font-medium text-muted">
          ⌘K
        </kbd>
      </div>
      <div className="ml-auto flex items-center gap-3">
        <span className="hidden items-center gap-2 rounded-full bg-pos/10 px-3 py-1.5 text-xs font-medium text-pos sm:flex">
          <span className="pulse-dot h-2 w-2 rounded-full bg-pos" />
          AI online
        </span>
        <ThemeToggle />
        <button
          className="relative rounded-xl border border-border bg-surface p-2.5 text-soft transition hover:bg-raised"
          aria-label="Notifications"
        >
          <Bell size={17} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-neg ring-2 ring-surface" />
        </button>
        <div className="flex items-center gap-2.5 pl-1">
          <Avatar name="Kemi Adeyemi" size={36} />
          <div className="hidden leading-tight md:block">
            <p className="text-sm font-semibold">Kemi Adeyemi</p>
            <p className="text-xs text-muted">Support lead</p>
          </div>
        </div>
      </div>
    </header>
  );
}
