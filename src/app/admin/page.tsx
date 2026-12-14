import { Suspense } from "react";
import Link from "next/link";

import { AdminBadge } from "@/components/app-header";
import { AppNav } from "@/components/app-nav";
import { DesignIcon, type DesignIconName } from "@/components/design-icon";
import { ScreenHeader } from "@/components/screen-header";
import { AdminAdjustForm, type AdminUserOption } from "@/components/admin-adjust-form";
import { AdminCreateUserForm } from "@/components/admin-create-user-form";
import { requireAdmin } from "@/lib/auth";
import {
  countTransactions,
  listInvites,
  listUsersForAdmin,
} from "@/lib/dal";
import { formatCents } from "@/lib/money";

const AVATAR_TONES = [
  "bg-brand-soft text-brand",
  "bg-[#e7f8f1] text-[#0f9e84]",
  "bg-[#fff4e0] text-[#d98a00]",
  "bg-[#ffe8ee] text-pink",
  "bg-[#e6f3ff] text-blue",
];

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

export default function AdminPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-1 flex-col bg-brand">
      <Suspense fallback={<AdminSkeleton />}>
        <AdminContent />
      </Suspense>
    </main>
  );
}

async function AdminContent() {
  await requireAdmin();
  const [users, invites, transactionCount] = await Promise.all([
    listUsersForAdmin(),
    listInvites(),
    countTransactions(),
  ]);

  const totalFloat = users.reduce((sum, user) => sum + user.balanceCents, 0n);
  const activeInvites = invites.filter((invite) => invite.status === "active").length;

  const options: AdminUserOption[] = users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    balanceLabel: formatCents(user.balanceCents),
  }));

  return (
    <>
      <ScreenHeader title="Admin" backHref="/settings" />

      <div className="relative flex-1 space-y-5 rounded-t-[30px] bg-white px-6 pb-28 pt-6">
        <div className="grid grid-cols-2 gap-3">
          <MetricCard
            icon="invites"
            label="Testers"
            value={String(users.length)}
            color="#ff4267"
            tint="bg-[#ffe8ee]"
          />
          <MetricCard
            icon="wallet"
            label="Total float"
            value={formatCents(totalFloat)}
            color="#3629b7"
            tint="bg-brand-soft"
          />
          <MetricCard
            icon="activity"
            label="Transactions"
            value={String(transactionCount)}
            color="#3629b7"
            tint="bg-brand-soft"
          />
          <MetricCard
            icon="invites"
            label="Active invites"
            value={String(activeInvites)}
            color="#ff4267"
            tint="bg-[#ffe8ee]"
          />
        </div>

        <Link
          href="/admin/invites"
          className="relative flex items-center justify-between overflow-hidden rounded-[16px] bg-gradient-to-r from-brand to-[#6a5ae0] p-4 text-white shadow-[0_22px_45px_-26px_rgba(54,41,183,0.9)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 -top-10 size-28 rounded-full bg-white/10"
          />
          <div className="relative flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-[12px] bg-white/15">
              <DesignIcon name="invites" size={20} color="#ffffff" />
            </span>
            <div>
              <p className="text-[14px] font-semibold">Invite codes</p>
              <p className="text-[12px] text-white/70">
                {activeInvites} active · single-use
              </p>
            </div>
          </div>
          <DesignIcon name="back" size={16} color="#ffffff" className="rotate-180" />
        </Link>

        <AdminCreateUserForm />

        <section aria-labelledby="users-heading" className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 id="users-heading" className="text-[16px] font-semibold tracking-tight">
              All accounts
            </h2>
            <span className="text-[12px] text-[#979797]">{users.length} testers</span>
          </div>

          <ul className="divide-y divide-[#f2f1f8] border-y border-[#f2f1f8]">
            {users.map((user, index) => (
              <li key={user.id} className="flex items-center gap-3 py-3">
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-full text-[11px] font-semibold ${
                    AVATAR_TONES[index % AVATAR_TONES.length]
                  }`}
                >
                  {initialsOf(user.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 truncate text-[14px] font-medium text-[#343434]">
                    {user.name}
                    {user.isAdmin ? <AdminBadge /> : null}
                  </p>
                  <p className="truncate text-[12px] text-[#979797]">{user.email}</p>
                </div>
                <p className="shrink-0 text-[14px] font-semibold text-[#343434] tabular-nums">
                  {formatCents(user.balanceCents)}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <AdminAdjustForm users={options} />
      </div>

      <AppNav />
    </>
  );
}

function MetricCard({
  icon,
  label,
  value,
  color,
  tint,
}: {
  icon: DesignIconName;
  label: string;
  value: string;
  color: string;
  tint: string;
}) {
  return (
    <div className="rounded-[16px] border border-[#f0eff7] bg-white p-4 shadow-[0_18px_40px_-40px_rgba(23,23,43,0.6)]">
      <span className={`grid size-10 place-items-center rounded-[12px] ${tint}`}>
        <DesignIcon name={icon} size={20} color={color} />
      </span>
      <p className="mt-3 text-[12px] text-[#979797]">{label}</p>
      <p className="mt-0.5 text-[16px] font-semibold text-[#343434] tabular-nums">
        {value}
      </p>
    </div>
  );
}

function AdminSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="h-[106px] bg-brand" />
      <div className="flex-1 space-y-4 rounded-t-[30px] bg-white px-6 pb-8 pt-6">
        <div className="grid grid-cols-2 gap-3">
          <div className="h-28 rounded-[16px] bg-[#f4f3fa]" />
          <div className="h-28 rounded-[16px] bg-[#f4f3fa]" />
          <div className="h-28 rounded-[16px] bg-[#f4f3fa]" />
          <div className="h-28 rounded-[16px] bg-[#f4f3fa]" />
        </div>
        <div className="h-20 rounded-[16px] bg-[#f4f3fa]" />
        <div className="h-80 rounded-2xl bg-[#f4f3fa]" />
        <div className="h-64 rounded-2xl bg-[#f4f3fa]" />
        <div className="h-72 rounded-2xl bg-[#f4f3fa]" />
      </div>
    </div>
  );
}
