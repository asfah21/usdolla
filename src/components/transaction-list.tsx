import { ArrowDownLeft, ArrowUpRight, ReceiptText } from "lucide-react";

import type { HistoryEntry } from "@/lib/dal";
import { formatCents } from "@/lib/money";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const TYPE_LABELS: Record<HistoryEntry["type"], string> = {
  TOPUP: "Sandbox top-up",
  TRANSFER: "P2P transfer",
  ADMIN_ADJUST: "Admin adjustment",
};

export function TransactionList({ entries }: { entries: HistoryEntry[] }) {
  return (
    <section aria-labelledby="history-heading" className="space-y-3">
      <div className="flex items-baseline justify-between">
        <h2 id="history-heading" className="text-sm font-semibold text-foreground">
          Transaction history
        </h2>
        <span className="text-[11px] text-muted">Latest {entries.length || 0}</span>
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border-subtle bg-surface/60 px-4 py-10 text-center">
          <ReceiptText className="size-6 text-muted" aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">No transactions yet</p>
          <p className="max-w-[16rem] text-xs text-muted">
            Buy Digital US Dollas or send some to another tester to see the history here.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {entries.map((entry) => {
            const incoming = entry.direction === "in";
            const Icon = incoming ? ArrowDownLeft : ArrowUpRight;

            return (
              <li
                key={`${entry.id}-${entry.direction}`}
                className="flex items-start gap-3 rounded-2xl border border-border-subtle bg-surface p-3"
              >
                <span
                  className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full ${
                    incoming
                      ? "bg-emerald/12 text-emerald"
                      : "bg-rose-500/10 text-rose-300"
                  }`}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate text-sm font-medium text-foreground">
                      {incoming ? "From " : "To "}
                      {entry.counterpartyName}
                    </p>
                    <p
                      className={`shrink-0 font-mono text-sm font-semibold ${
                        incoming ? "text-emerald" : "text-rose-300"
                      }`}
                    >
                      {incoming ? "+" : "-"} {formatCents(entry.amountCents)}
                    </p>
                  </div>

                  <p className="truncate text-[11px] text-muted">
                    {TYPE_LABELS[entry.type]}
                    {entry.counterpartyEmail ? ` · ${entry.counterpartyEmail}` : ""}
                  </p>

                  {entry.note ? (
                    <p className="mt-1 line-clamp-2 text-xs text-foreground/80">
                      “{entry.note}”
                    </p>
                  ) : null}

                  <p className="mt-1 text-[11px] text-muted">
                    {dateFormatter.format(entry.createdAt)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
