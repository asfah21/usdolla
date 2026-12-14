import { ArrowDownLeft, ArrowUpRight, ShieldCheck, Wallet } from "lucide-react";

import { formatCents } from "@/lib/money";

type BalanceCardProps = {
  balanceLabel: string;
  name: string;
  email: string;
};

export function BalanceCard({ balanceLabel, name, email }: BalanceCardProps) {
  return (
    <section aria-label="Digital US Dolla balance" className="relative">
      <div className="relative overflow-hidden rounded-[22px] bg-[#15115c] p-5 text-white shadow-[0_28px_50px_-28px_rgba(21,17,92,0.85)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 size-64 rounded-full bg-[#0d6efd]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-2 -top-12 size-44 rounded-full bg-[#3fa4ff]/45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-10 size-52 rounded-full bg-white/5"
        />

        <div className="relative">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/65">
                Digital US Dolla Balance
              </p>
              <p className="mt-0.5 text-[10px] text-white/45">$1 = 1 DUSD</p>
            </div>
            <span className="grid size-9 place-items-center rounded-full bg-white/10 text-white/80 ring-1 ring-white/15">
              <Wallet className="size-4" aria-hidden="true" />
            </span>
          </div>

          <p className="mt-7 text-[34px] font-semibold leading-none tracking-tight tabular-nums">
            {balanceLabel}
          </p>

          <div className="mt-7 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-white/45">
                Account holder
              </p>
              <p className="mt-1 truncate text-sm font-medium">{name}</p>
              <p className="truncate text-[10px] text-white/50">{email}</p>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 text-[9px] font-medium uppercase tracking-[0.16em] text-white/45">
                <ShieldCheck className="size-2.5" aria-hidden="true" />
                Sandbox
              </span>
              <p className="mt-1 text-xl font-bold italic tracking-tight">DUSD</p>
            </div>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="-mt-1.5 mx-4 h-2.5 rounded-b-[14px] bg-pink shadow-[0_10px_20px_-14px_rgba(255,66,103,0.9)]"
      />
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
      <div className="rounded-2xl border border-border-subtle/70 bg-white p-3.5 shadow-[0_18px_40px_-40px_rgba(23,23,43,0.6)]">
        <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">
          <span className="grid size-6 place-items-center rounded-full bg-[#e7f8f1] text-success">
            <ArrowDownLeft className="size-3.5" aria-hidden="true" />
          </span>
          In · recent
        </p>
        <p className="mt-2 text-base font-semibold text-success tabular-nums">
          {formatCents(inCents)}
        </p>
      </div>

      <div className="rounded-2xl border border-border-subtle/70 bg-white p-3.5 shadow-[0_18px_40px_-40px_rgba(23,23,43,0.6)]">
        <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">
          <span className="grid size-6 place-items-center rounded-full bg-[#ffe8ee] text-pink">
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </span>
          Out · recent
        </p>
        <p className="mt-2 text-base font-semibold text-pink tabular-nums">
          {formatCents(outCents)}
        </p>
      </div>
    </div>
  );
}
