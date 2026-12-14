import { Wallet } from "lucide-react";

type BrandProps = {
  subtitle?: string;
  tone?: "dark" | "light";
};

export function Brand({ subtitle, tone = "dark" }: BrandProps) {
  const light = tone === "light";

  return (
    <div className="flex items-center gap-2.5">
      <span
        className={`flex size-9 items-center justify-center rounded-[12px] ${
          light
            ? "bg-white/15 text-white ring-1 ring-white/20"
            : "bg-brand text-white shadow-[0_10px_22px_-14px_rgba(54,41,183,0.9)]"
        }`}
      >
        <Wallet className="size-[18px]" aria-hidden="true" />
      </span>
      <span className="leading-tight">
        <span
          className={`block text-[15px] font-semibold tracking-tight ${
            light ? "text-white" : "text-foreground"
          }`}
        >
          USDolla
        </span>
        {subtitle ? (
          <span
            className={`block text-[10px] font-medium ${
              light ? "text-white/60" : "text-muted"
            }`}
          >
            {subtitle}
          </span>
        ) : null}
      </span>
    </div>
  );
}
