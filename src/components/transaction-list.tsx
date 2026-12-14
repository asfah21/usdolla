import {
  ArrowDownLeft,
  Plus,
  ReceiptText,
  Scale,
  Send,
  type LucideIcon,
} from "lucide-react";

import type { HistoryEntry } from "@/lib/dal";
import { groupHistoryByDay } from "@/lib/history";
import { formatCents } from "@/lib/money";

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});

function entryMeta(entry: HistoryEntry): {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  tint: string;
} {
  if (entry.type === "TOPUP") {
    return {
      title: "Top up",
      subtitle: "Sandbox top-up · $1 = 1 DUSD",
      icon: Plus,
      tint: "bg-[#e4faf5] text-[#0f9e84]",
    };
  }

  if (entry.type === "ADMIN_ADJUST") {
    return {
      title: entry.direction === "in" ? "Admin credit" : "Admin debit",
      subtitle: entry.note || "Manual adjustment by an admin",
      icon: Scale,
      tint: "bg-[#fff4e0] text-[#d98a00]",
    };
  }

  if (entry.direction === "in") {
    return {
      title: `From ${entry.counterpartyName}`,
      subtitle: entry.note || entry.counterpartyEmail || "P2P transfer",
      icon: ArrowDownLeft,
      tint: "bg-[#e7f8f1] text-success",
    };
  }

  return {
    title: `To ${entry.counterpartyName}`,
    subtitle: entry.note || entry.counterpartyEmail || "P2P transfer",
    icon: Send,
    tint: "bg-[#ffe8ee] text-pink",
  };
}

export function TransactionList({ entries }: { entries: HistoryEntry[] }) {
  const groups = groupHistoryByDay(entries);

  return (
    <section aria-labelledby="history-heading" className="space-y-3">
      <div className="flex items-baseline justify-between">
        <h2 id="history-heading" className="text-[15px] font-semibold tracking-tight">
          Recent activity
        </h2>
        <span className="text-[10px] font-medium text-muted">
          Latest {entries.length || 0}
        </span>
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border-subtle bg-white px-4 py-10 text-center">
          <span className="grid size-11 place-items-center rounded-full bg-brand-soft text-brand">
            <ReceiptText className="size-5" aria-hidden="true" />
          </span>
          <p className="text-sm font-medium text-foreground">No transactions yet</p>
          <p className="max-w-[16rem] text-[11px] leading-relaxed text-muted">
            Buy Digital US Dollas or send some to another tester to see the history here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border-subtle/70 bg-white shadow-[0_18px_44px_-42px_rgba(23,23,43,0.6)]">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="border-b border-border-subtle/60 bg-[#faf9ff] px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
                {group.label}
              </p>
              <ul className="divide-y divide-border-subtle/60">
                {group.entries.map((entry) => {
                  const incoming = entry.direction === "in";
                  const meta = entryMeta(entry);
                  const Icon = meta.icon;

                  return (
                    <li
                      key={`${entry.id}-${entry.direction}`}
                      className="flex items-center gap-3 px-4 py-3"
                    >
                      <span
                        className={`grid size-10 shrink-0 place-items-center rounded-[13px] ${meta.tint}`}
                      >
                        <Icon className="size-[18px]" aria-hidden="true" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-3">
                          <p className="truncate text-[13px] font-medium text-foreground">
                            {meta.title}
                          </p>
                          <p
                            className={`shrink-0 text-[13px] font-semibold tabular-nums ${
                              incoming ? "text-success" : "text-pink"
                            }`}
                          >
                            {incoming ? "+" : "−"}
                            {formatCents(entry.amountCents)}
                          </p>
                        </div>
                        <p className="mt-0.5 truncate text-[10px] text-muted">
                          {meta.subtitle}
                        </p>
                        <p className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.1em] text-muted/70">
                          {timeFormatter.format(entry.createdAt)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
