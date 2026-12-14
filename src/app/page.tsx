import { Suspense } from "react";

import { BalanceCard, BalancePills } from "@/components/balance-card";
import { SiteHeader } from "@/components/site-header";
import { TransactionList } from "@/components/transaction-list";
import { WalletActions } from "@/components/wallet-actions";
import { requireUser } from "@/lib/auth";
import { getHistoryForUser } from "@/lib/dal";
import { formatCents } from "@/lib/money";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-4 pb-12 pt-4">
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard />
      </Suspense>
    </main>
  );
}

async function Dashboard() {
  const user = await requireUser();
  const history = await getHistoryForUser(user.id);

  return (
    <>
      <SiteHeader user={user} />

      <BalanceCard
        balanceLabel={formatCents(user.balanceCents)}
        name={user.name}
        email={user.email}
      />

      <WalletActions />

      <BalancePills history={history} />

      <TransactionList entries={history} />

      <p className="text-center text-[11px] text-muted">
        Sandbox only — no real money moves. $1 = 1 DUSD.
      </p>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-5" aria-hidden="true">
      <div className="flex items-center justify-between">
        <div className="h-10 w-36 rounded-2xl bg-surface" />
        <div className="h-9 w-20 rounded-full bg-surface" />
      </div>
      <div className="h-56 rounded-3xl bg-surface" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-12 rounded-2xl bg-surface" />
        <div className="h-12 rounded-2xl bg-surface" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="h-20 rounded-2xl bg-surface" />
        <div className="h-20 rounded-2xl bg-surface" />
      </div>
      <div className="space-y-2">
        <div className="h-20 rounded-2xl bg-surface" />
        <div className="h-20 rounded-2xl bg-surface" />
        <div className="h-20 rounded-2xl bg-surface" />
      </div>
    </div>
  );
}
