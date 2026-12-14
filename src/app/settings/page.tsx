import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AdminBadge } from "@/components/app-header";
import { AppNav } from "@/components/app-nav";
import { DesignIcon } from "@/components/design-icon";
import { ScreenHeader } from "@/components/screen-header";
import { SignOutButton } from "@/components/sign-out-button";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Settings · USDolla",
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

function SettingsLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="flex items-center justify-between py-4">
      <span className="text-[14px] font-medium text-[#343434]">{label}</span>
      <DesignIcon name="back" size={16} color="#cacaca" className="rotate-180" />
    </Link>
  );
}

export default function SettingsPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-1 flex-col bg-brand">
      <ScreenHeader title="Settings" backHref="/" />
      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsContent />
      </Suspense>
      <AppNav />
    </main>
  );
}

async function SettingsContent() {
  const user = await requireUser();

  return (
    <div className="relative flex-1 rounded-t-[30px] bg-white px-6 pb-28 pt-0">
      <div className="-mt-12 flex flex-col items-center">
        <span className="grid size-24 place-items-center rounded-full bg-brand text-[24px] font-semibold text-white ring-4 ring-white">
          {initialsOf(user.name)}
        </span>
        <p className="mt-3 flex items-center gap-2 text-[16px] font-semibold text-brand">
          {user.name}
          {user.isAdmin ? <AdminBadge /> : null}
        </p>
        <p className="mt-0.5 text-[12px] text-[#979797]">{user.email}</p>
      </div>

      <div className="mt-8 divide-y divide-[#f2f1f8] border-y border-[#f2f1f8]">
        <SettingsLink href="/card" label="Account & card" />
        {user.isAdmin ? (
          <>
            <SettingsLink href="/admin" label="Admin console" />
            <SettingsLink href="/admin/invites" label="Invite codes" />
          </>
        ) : null}
        <div className="flex items-center justify-between py-4">
          <span className="text-[14px] font-medium text-[#343434]">App information</span>
          <span className="text-[12px] text-[#979797]">v0.1 · sandbox</span>
        </div>
        <SignOutButton />
      </div>

      <p className="mt-8 text-center text-[10px] leading-relaxed text-[#979797]">
        USDolla closed test · $1 = 1 DUSD
      </p>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div
      className="flex-1 animate-pulse rounded-t-[30px] bg-white px-6 pb-28 pt-0"
      aria-hidden="true"
    >
      <div className="-mt-12 flex flex-col items-center">
        <div className="size-24 rounded-full bg-[#ecebf4] ring-4 ring-white" />
        <div className="mt-3 h-4 w-32 rounded-full bg-[#f4f3fa]" />
        <div className="mt-2 h-3 w-40 rounded-full bg-[#f4f3fa]" />
      </div>
      <div className="mt-8 h-64 rounded-2xl bg-[#f4f3fa]" />
    </div>
  );
}
