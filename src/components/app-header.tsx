import Link from "next/link";
import { ArrowLeft, Bell, LogOut, ShieldCheck } from "lucide-react";

import { Brand } from "@/components/brand";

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

export function DashboardHeader({ user }: { user: HeaderUser }) {
  const firstName = user.name.split(/\s+/)[0] || "there";

  return (
    <header className="relative overflow-hidden bg-brand px-6 pb-16 pt-7 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-20 size-52 rounded-full bg-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 top-12 size-40 rounded-full bg-[#8f86ff]/25"
      />

      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-white/15 text-sm font-semibold ring-1 ring-white/25">
            {initialsOf(user.name)}
          </span>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/60">
              Welcome back
            </p>
            <p className="text-[15px] font-medium">Hi, {firstName}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {user.isAdmin ? (
            <Link
              href="/admin/invites"
              aria-label="Invite codes"
              className="relative grid size-10 place-items-center rounded-full bg-white/12 text-white transition hover:bg-white/20"
            >
              <Bell className="size-[18px]" aria-hidden="true" />
              <span className="absolute right-2 top-2 size-2 rounded-full bg-pink ring-2 ring-brand" />
            </Link>
          ) : null}

          <form action="/api/auth/logout" method="post">
            <button
              type="submit"
              aria-label={`Sign out ${user.email}`}
              className="grid size-10 place-items-center rounded-full bg-white/12 text-white transition hover:bg-white/20"
            >
              <LogOut className="size-[18px]" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  backHref: string;
  backLabel: string;
};

export function PageHeader({
  title,
  subtitle,
  backHref,
  backLabel,
}: PageHeaderProps) {
  return (
    <header className="relative overflow-hidden bg-brand px-6 pb-14 pt-7 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-16 size-44 rounded-full bg-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-14 top-16 size-36 rounded-full bg-[#8f86ff]/25"
      />

      <div className="relative flex items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3.5 py-2 text-xs font-medium text-white/90 transition hover:bg-white/20"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {backLabel}
        </Link>
        <Brand tone="light" subtitle="Closed-test" />
      </div>

      <h1 className="relative mt-6 text-xl font-semibold tracking-tight">{title}</h1>
      {subtitle ? (
        <p className="relative mt-1 max-w-[19rem] text-xs leading-relaxed text-white/65">
          {subtitle}
        </p>
      ) : null}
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
