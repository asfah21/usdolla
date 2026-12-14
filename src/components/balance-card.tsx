import { ArrowDownLeft, ArrowUpRight, ShieldCheck, Wallet } from "lucide-react";

import { formatCents } from "@/lib/money";

type BalanceCardProps = {
  balanceLabel: string;
  name: string;
  email: string;
};

export function BalanceCard({ balanceLabel, name, email }: BalanceCardProps) {
  return (
    <section
      aria-label="Digital US Dolla balance"
      className="relative overflow-hidden rounded-3xl border border-emerald/25 bg-gradient-to-br from-emerald/20 via-surface to-surface-2 p-5 shadow-[0_20px_60px_-30px_rgba(16,185,129,0.55)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-16 size-44 rounded-full bg-emerald/20 blur-3xl"
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-emerald/80">
            Digital US Dolla Balance
          </p>
          <p className="mt-1 text-[11px] text-muted">$1 = 1 DUSD</p>
        </div>
        <span className="flex size-9 items-center justify-center rounded-full bg-black/25 text-emerald ring-1 ring-emerald/25">
          <Wallet className="size-4" aria-hidden="true" />
        </span>
      </div>

      <p className="relative mt-5 font-mono text-4xl font-semibold tracking-tight text-foreground">
        {balanceLabel}
      </p>

      <div className="relative mt-5 flex items-center justify-between border-t border-white/5 pt-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{name}</p>
          <p className="truncate text-xs text-muted">{email}</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-emerald">
          <ShieldCheck className="size-3" aria-hidden="true" />
          Sandbox
        </span>
      </div>
    </section>
  );
}

export function BalancePills({
  history,
}: {
  history: { direction: "in" | "out"; amountCents: bigint }[];
}) {
  let inCents = 0n;
  let outCents = 0n;

  for (const entry of history) {
    if (entry.direction === "in") {
      inCents += entry.amountCents;
    } else {
      outCents += entry.amountCents;
    }
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-2xl border border-border-subtle bg-surface p-3">
        <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted">
          <ArrowDownLeft className="size-3.5 text-emerald" aria-hidden="true" />
          In (recent)
        </p>
        <p className="mt-1 font-mono text-lg font-semibold text-emerald">
          {formatCents(inCents)}
        </p>
      </div>
      <div className="rounded-2xl border border-border-subtle bg-surface p-3">
        <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted">
          <ArrowUpRight className="size-3.5 text-rose-400" aria-hidden="true" />
          Out (recent)
        </p>
        <p className="mt-1 font-mono text-lg font-semibold text-rose-300">
          {formatCents(outCents)}
        </p>
      </div>
    </div>
  );
}
