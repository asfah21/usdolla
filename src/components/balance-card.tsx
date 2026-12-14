type BalanceCardProps = {
  balanceLabel: string;
  name: string;
  email: string;
};

export function BalanceCard({ balanceLabel, name }: BalanceCardProps) {
  return (
    <section aria-label="Digital US Dolla balance" className="relative">
      <div className="relative aspect-[327/204] w-full overflow-hidden rounded-[16px] bg-[#1e1671] p-5 text-white shadow-[0_26px_48px_-28px_rgba(30,22,113,0.9)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 size-64 rounded-full bg-[#1573ff]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-2 -top-14 size-44 rounded-full bg-[#4eb4ff]/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-14 size-52 rounded-full bg-[#2a1f8f]"
        />

        <div className="relative flex h-full flex-col">
          <p className="truncate text-[24px] font-normal leading-[32px]">{name}</p>

          <div className="mt-10">
            <p className="text-[14px] font-medium leading-[18px]">
              Digital US Dolla Balance
            </p>
            <p className="mt-0.5 text-[9px] font-medium leading-[12px] text-white/70">
              $1 = 1 DUSD
            </p>
            <p className="mt-1 text-[16px] font-normal leading-[16px]">
              DUSD <span className="tracking-[0.18em]">•••• 2026</span>
            </p>
          </div>

          <p className="mt-auto flex items-end justify-between gap-3 text-[20px] leading-[20px]">
            <span className="truncate font-semibold tabular-nums">{balanceLabel}</span>
            <span className="shrink-0 font-bold italic tracking-tight">DUSD</span>
          </p>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="-mt-1 mx-4 h-2.5 rounded-b-[13px] bg-[#ff4267] shadow-[0_10px_20px_-14px_rgba(255,66,103,0.9)]"
      />
    </section>
  );
}
