import Link from "next/link";

import { DesignIcon, type DesignIconName } from "@/components/design-icon";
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
  icon: DesignIconName;
  iconBg: string;
} {
  if (entry.type === "TOPUP") {
    return {
      title: "Top up",
      subtitle: entry.note || "Sandbox top-up",
      icon: "wallet",
      iconBg: "#3629b7",
    };
  }

  if (entry.type === "ADMIN_ADJUST") {
    return {
      title: entry.direction === "in" ? "Admin credit" : "Admin debit",
      subtitle: entry.note || "Manual adjustment by an admin",
      icon: "receipt",
      iconBg: "#ffaf2a",
    };
  }

  if (entry.direction === "in") {
    return {
      title: `From ${entry.counterpartyName}`,
      subtitle: entry.note || entry.counterpartyEmail || "P2P transfer",
      icon: "receive",
      iconBg: "#0890fe",
    };
  }

  return {
    title: `To ${entry.counterpartyName}`,
    subtitle: entry.note || entry.counterpartyEmail || "P2P transfer",
    icon: "transfer",
    iconBg: "#ff4267",
  };
}

type TransactionListProps = {
  entries: HistoryEntry[];
  title?: string;
  action?: { label: string; href: string };
};

export function TransactionList({ entries, title, action }: TransactionListProps) {
  const groups = groupHistoryByDay(entries);

  return (
    <section aria-labelledby={title ? "history-heading" : undefined} className="space-y-3">
      {title ? (
        <div className="flex items-baseline justify-between">
          <h2 id="history-heading" className="text-[16px] font-semibold tracking-tight">
            {title}
          </h2>
          {action ? (
            <Link
              href={action.href}
              className="text-[12px] font-medium text-brand hover:underline"
            >
              {action.label}
            </Link>
          ) : null}
        </div>
      ) : null}

      {entries.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[16px] border border-dashed border-[#ececf4] bg-white px-4 py-10 text-center">
          <span className="grid size-11 place-items-center rounded-full bg-brand-soft text-brand">
            <DesignIcon name="activity" size={22} color="#3629b7" />
          </span>
          <p className="text-[14px] font-medium text-[#343434]">No transactions yet</p>
          <p className="max-w-[16rem] text-[12px] leading-relaxed text-[#979797]">
            Buy Digital US Dollas or send some to another tester to see the history here.
          </p>
        </div>
      ) : (
        <div>
          {groups.map((group) => (
            <div key={group.label}>
              <p className="py-2 text-[12px] font-semibold text-[#979797]">
                {group.label}
              </p>
              <ul className="divide-y divide-[#f2f1f8]">
                {group.entries.map((entry) => {
                  const incoming = entry.direction === "in";
                  const meta = entryMeta(entry);

                  return (
                    <li
                      key={`${entry.id}-${entry.direction}`}
                      className="flex min-h-[53px] items-center gap-3 py-2"
                    >
                      <span
                        className="grid size-10 shrink-0 place-items-center rounded-[13px]"
                        style={{ backgroundColor: meta.iconBg }}
                      >
                        <DesignIcon name={meta.icon} size={20} color="#ffffff" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-3">
                          <p className="truncate text-[14px] font-medium text-[#343434]">
                            {meta.title}
                          </p>
                          <p
                            className={`shrink-0 text-[14px] font-semibold tabular-nums ${
                              incoming ? "text-brand" : "text-pink"
                            }`}
                          >
                            {incoming ? "+" : "−"}
                            {formatCents(entry.amountCents)}
                          </p>
                        </div>
                        <p className="mt-0.5 truncate text-[12px] text-[#979797]">
                          {meta.subtitle} · {timeFormatter.format(entry.createdAt)}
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
