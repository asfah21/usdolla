import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { DesignIcon } from "@/components/design-icon";

type HeaderUser = {
  name: string;
  email: string;
  isAdmin: boolean;
};

function initialsOf(name: string) {
  const initials = name
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return initials || "U";
}

export function DashboardHeader({
  user,
  badge,
}: {
  user: HeaderUser;
  badge?: number;
}) {
  const firstName = user.name.split(/\s+/)[0] || "there";

  return (
    <header className="relative px-6 pb-8 pt-[max(1.5rem,env(safe-area-inset-top))] text-white">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-4">
          <span className="grid size-[50px] shrink-0 place-items-center rounded-full bg-white/15 text-[15px] font-semibold ring-1 ring-white/25">
            {initialsOf(user.name)}
          </span>
          <p className="truncate text-[16px] font-medium">Hi, {firstName}</p>
        </div>

        <Link
          href="/notifications"
          aria-label="Notifications"
          className="relative grid size-10 shrink-0 place-items-center"
        >
          <DesignIcon name="bell" size={24} color="#ffffff" />
          {badge ? (
            <span className="absolute right-0.5 top-0.5 grid size-4 place-items-center rounded-full bg-pink text-[9px] font-medium leading-none text-white">
              {badge > 9 ? "9+" : badge}
            </span>
          ) : null}
        </Link>
      </div>
    </header>
  );
}

export function AdminBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-brand">
      <ShieldCheck className="size-2.5" aria-hidden="true" />
      Admin
    </span>
  );
}
