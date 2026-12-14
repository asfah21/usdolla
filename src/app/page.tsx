import { Suspense } from "react";

import { AppNav } from "@/components/app-nav";
import { DashboardHeader } from "@/components/app-header";
import { BalanceCard, BalancePills } from "@/components/balance-card";
import { TransactionList } from "@/components/transaction-list";
import { WalletActions } from "@/components/wallet-actions";
import { requireUser } from "@/lib/auth";
import { getHistoryForUser } from "@/lib/dal";
import { formatCents } from "@/lib/money";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col bg-[#f7f7fc] pb-28">
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Dashboard({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  const user = await requireUser();
  const history = await getHistoryForUser(user.id);
  const params = await searchParams;
  const action = typeof params.action === "string" ? params.action : undefined;
  const initialAction =
    action === "buy" || action === "send" ? action : undefined;

  return (
    <>
      <DashboardHeader user={user} />

      <div className="-mt-8 flex-1 rounded-t-[30px] bg-[#f7f7fc] px-5 pb-8 pt-5">
        <BalanceCard
          balanceLabel={formatCents(user.balanceCents)}
          name={user.name}
          email={user.email}
        />

        <div className="mt-5">
          <WalletActions
            key={initialAction ?? "closed"}
            isAdmin={user.isAdmin}
            initialAction={initialAction}
          />
        </div>

        <div className="mt-4">
          <BalancePills history={history} />
        </div>

        <div id="history" className="mt-6 scroll-mt-4">
          <TransactionList entries={history} />
        </div>

        <p className="mt-6 text-center text-[10px] leading-relaxed text-muted">
          Sandbox only — no real money moves. $1 = 1 DUSD.
        </p>
      </div>

      <AppNav isAdmin={user.isAdmin} />
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="h-40 bg-brand" />
      <div className="-mt-8 space-y-4 rounded-t-[30px] bg-[#f7f7fc] px-5 pb-8 pt-6">
        <div className="h-52 rounded-[22px] bg-[#e9e8f4]" />
        <div className="grid grid-cols-3 gap-3">
          <div className="h-24 rounded-[18px] bg-white" />
          <div className="h-24 rounded-[18px] bg-white" />
          <div className="h-24 rounded-[18px] bg-white" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="h-20 rounded-2xl bg-white" />
          <div className="h-20 rounded-2xl bg-white" />
        </div>
        <div className="h-64 rounded-2xl bg-white" />
      </div>
    </div>
  );
}
