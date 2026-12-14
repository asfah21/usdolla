import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, ReceiptText, Ticket, Users, Wallet } from "lucide-react";

import { AppNav } from "@/components/app-nav";
import { AdminBadge, PageHeader } from "@/components/app-header";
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
  "bg-[#e4faf5] text-[#0f9e84]",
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
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col bg-[#f7f7fc] pb-28">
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
      <PageHeader
        title="Admin console"
        subtitle="Closed-test controls. Balances update instantly for testers."
        backHref="/"
        backLabel="Dashboard"
      />

      <div className="-mt-8 flex-1 space-y-5 rounded-t-[30px] bg-[#f7f7fc] px-5 pb-8 pt-10">
        <div className="grid grid-cols-2 gap-3">
          <MetricCard
            icon={Users}
            label="Testers"
            value={String(users.length)}
            tint="bg-brand-soft text-brand"
          />
          <MetricCard
            icon={Wallet}
            label="Total float"
            value={formatCents(totalFloat)}
            tint="bg-[#e4faf5] text-[#0f9e84]"
          />
          <MetricCard
            icon={ReceiptText}
            label="Transactions"
            value={String(transactionCount)}
            tint="bg-[#e6f3ff] text-blue"
          />
          <MetricCard
            icon={Ticket}
            label="Active invites"
            value={String(activeInvites)}
            tint="bg-[#ffe8ee] text-pink"
          />
        </div>

        <Link
          href="/admin/invites"
          className="relative flex items-center justify-between overflow-hidden rounded-2xl bg-gradient-to-r from-brand to-[#6a5ae0] p-4 text-white shadow-[0_22px_45px_-26px_rgba(54,41,183,0.9)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 -top-10 size-28 rounded-full bg-white/10"
          />
          <div className="relative flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-white/15">
              <Ticket className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold">Invite codes</p>
              <p className="text-[10px] text-white/70">
                {activeInvites} active · single-use
              </p>
            </div>
          </div>
          <ChevronRight className="relative size-4 text-white/70" aria-hidden="true" />
        </Link>

        <AdminCreateUserForm />

        <section aria-labelledby="users-heading" className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 id="users-heading" className="text-[15px] font-semibold tracking-tight">
              All accounts
            </h2>
            <span className="text-[10px] font-medium text-muted">
              {users.length} testers
            </span>
          </div>

          <ul className="overflow-hidden rounded-2xl border border-border-subtle/70 bg-white shadow-[0_18px_44px_-42px_rgba(23,23,43,0.6)]">
            {users.map((user, index) => (
              <li
                key={user.id}
                className="flex items-center gap-3 border-b border-border-subtle/60 px-4 py-3 last:border-0"
              >
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-full text-[11px] font-semibold ${
                    AVATAR_TONES[index % AVATAR_TONES.length]
                  }`}
                >
                  {initialsOf(user.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 truncate text-[13px] font-medium text-foreground">
                    {user.name}
                    {user.isAdmin ? <AdminBadge /> : null}
                  </p>
                  <p className="truncate text-[10px] text-muted">{user.email}</p>
                </div>
                <p className="shrink-0 text-[13px] font-semibold text-foreground tabular-nums">
                  {formatCents(user.balanceCents)}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <AdminAdjustForm users={options} />
      </div>

      <AppNav isAdmin />
    </>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  tint,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  tint: string;
}) {
  return (
    <div className="rounded-2xl border border-border-subtle/70 bg-white p-4 shadow-[0_18px_40px_-40px_rgba(23,23,43,0.6)]">
      <span className={`grid size-9 place-items-center rounded-xl ${tint}`}>
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <p className="mt-3 text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
        {label}
      </p>
      <p className="mt-0.5 text-base font-semibold text-foreground tabular-nums">
        {value}
      </p>
    </div>
  );
}

function AdminSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="h-48 bg-brand" />
      <div className="-mt-8 space-y-4 rounded-t-[30px] bg-[#f7f7fc] px-5 pb-8 pt-6">
        <div className="grid grid-cols-2 gap-3">
          <div className="h-28 rounded-2xl bg-white" />
          <div className="h-28 rounded-2xl bg-white" />
          <div className="h-28 rounded-2xl bg-white" />
          <div className="h-28 rounded-2xl bg-white" />
        </div>
        <div className="h-20 rounded-2xl bg-white" />
        <div className="h-80 rounded-2xl bg-white" />
        <div className="h-64 rounded-2xl bg-white" />
        <div className="h-72 rounded-2xl bg-white" />
      </div>
    </div>
  );
}
