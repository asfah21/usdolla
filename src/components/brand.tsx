import { Wallet } from "lucide-react";

export function Brand({ subtitle }: { subtitle?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 items-center justify-center rounded-2xl bg-emerald/15 text-emerald ring-1 ring-emerald/30">
        <Wallet className="size-5" aria-hidden="true" />
      </span>
      <span className="leading-tight">
        <span className="block text-base font-semibold tracking-tight text-foreground">
          USDolla
        </span>
        {subtitle ? (
          <span className="block text-xs text-muted">{subtitle}</span>
        ) : null}
      </span>
    </div>
  );
}
