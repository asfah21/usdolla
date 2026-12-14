import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight, ReceiptText, Ticket, Users } from "lucide-react";

import { AdminAdjustForm, type AdminUserOption } from "@/components/admin-adjust-form";
import { AdminCreateUserForm } from "@/components/admin-create-user-form";
import { SiteHeader } from "@/components/site-header";
import { requireAdmin } from "@/lib/auth";
import {
  countTransactions,
  listInvites,
  listUsersForAdmin,
} from "@/lib/dal";
import { formatCents } from "@/lib/money";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export default function AdminPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-4 pb-12 pt-4">
      <Suspense fallback={<AdminSkeleton />}>
        <AdminContent />
      </Suspense>
    </main>
  );
}

async function AdminContent() {
  const admin = await requireAdmin();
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
      <SiteHeader user={admin} />

      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Dashboard
        </Link>
      </div>

      <header className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">Admin console</h1>
        <p className="text-xs text-muted">
          Closed-test controls. Balances update instantly for testers.
        </p>
      </header>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-2xl border border-border-subtle bg-surface p-3">
          <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-muted">
            <Users className="size-3.5 text-emerald" aria-hidden="true" />
            Testers
          </p>
          <p className="mt-1 font-mono text-xl font-semibold">{users.length}</p>
        </div>
        <div className="rounded-2xl border border-border-subtle bg-surface p-3">
          <p className="text-[10px] font-medium uppercase tracking-wide text-muted">Total float</p>
          <p className="mt-1 font-mono text-lg font-semibold text-emerald">
            {formatCents(totalFloat)}
          </p>
        </div>
        <div className="rounded-2xl border border-border-subtle bg-surface p-3">
          <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-muted">
            <ReceiptText className="size-3.5 text-emerald" aria-hidden="true" />
            Txns
          </p>
          <p className="mt-1 font-mono text-xl font-semibold">{transactionCount}</p>
        </div>
      </div>

      <Link
        href="/admin/invites"
        className="flex items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-surface p-3 transition hover:border-emerald/40"
      >
        <span className="flex items-center gap-2 text-sm font-medium">
          <Ticket className="size-4 text-emerald" aria-hidden="true" />
          Invite codes
        </span>
        <span className="flex items-center gap-1 text-xs text-muted">
          {activeInvites} active
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </span>
      </Link>

      <AdminCreateUserForm />

      <section aria-labelledby="users-heading" className="space-y-3">
        <h2 id="users-heading" className="text-sm font-semibold">
          All accounts
        </h2>

        <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-2 text-[10px] uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">
                  Tester
                </th>
                <th scope="col" className="px-3 py-2 text-right font-medium">
                  Balance
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-3 py-3">
                    <p className="flex items-center gap-1.5 font-medium text-foreground">
                      {user.name}
                      {user.isAdmin ? (
                        <span className="rounded-full bg-emerald/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-emerald">
                          Admin
                        </span>
                      ) : null}
                    </p>
                    <p className="truncate text-[11px] text-muted">{user.email}</p>
                    <p className="text-[10px] text-muted/70">
                      Joined {dateFormatter.format(user.createdAt)}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-[13px] font-semibold">
                    {formatCents(user.balanceCents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AdminAdjustForm users={options} />
    </>
  );
}

function AdminSkeleton() {
  return (
    <div className="animate-pulse space-y-5" aria-hidden="true">
      <div className="h-10 w-36 rounded-2xl bg-surface" />
      <div className="h-4 w-24 rounded-full bg-surface" />
      <div className="h-12 rounded-2xl bg-surface" />
      <div className="grid grid-cols-3 gap-2">
        <div className="h-20 rounded-2xl bg-surface" />
        <div className="h-20 rounded-2xl bg-surface" />
        <div className="h-20 rounded-2xl bg-surface" />
      </div>
      <div className="h-14 rounded-2xl bg-surface" />
      <div className="h-64 rounded-2xl bg-surface" />
      <div className="h-56 rounded-2xl bg-surface" />
      <div className="h-72 rounded-2xl bg-surface" />
    </div>
  );
}
