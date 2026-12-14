import { Suspense } from "react";

import { AppNav } from "@/components/app-nav";
import { DashboardHeader } from "@/components/app-header";
import { BalanceCard } from "@/components/balance-card";
import { TransactionList } from "@/components/transaction-list";
import { WalletActions } from "@/components/wallet-actions";
import { requireUser } from "@/lib/auth";
import { getHistoryForUser } from "@/lib/dal";
import { getNotificationsForUser } from "@/lib/notifications";
import { formatCents } from "@/lib/money";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-1 flex-col bg-brand">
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
  const [history, notifications, params] = await Promise.all([
    getHistoryForUser(user.id, { limit: 3 }),
    getNotificationsForUser(user),
    searchParams,
  ]);

  const action = typeof params.action === "string" ? params.action : undefined;
  const initialAction =
    action === "buy" || action === "send" ? action : undefined;

  return (
    <>
      <DashboardHeader user={user} badge={notifications.length} />

      <div className="relative flex-1 rounded-t-[30px] bg-white px-6 pb-28 pt-6">
        <BalanceCard
          balanceLabel={formatCents(user.balanceCents)}
          name={user.name}
          email={user.email}
        />

        <div className="mt-12">
          <WalletActions
            key={initialAction ?? "closed"}
            isAdmin={user.isAdmin}
            initialAction={initialAction}
            userEmail={user.email}
          />
        </div>

        <div className="mt-8">
          <TransactionList
            entries={history}
            title="Recent activity"
            action={{ label: "See all", href: "/activity" }}
          />
        </div>

        <p className="mt-8 text-center text-[10px] leading-relaxed text-[#979797]">
          Sandbox only — no real money moves. $1 = 1 DUSD.
        </p>
      </div>

      <AppNav />
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="h-[106px] bg-brand" />
      <div className="flex-1 space-y-5 rounded-t-[30px] bg-white px-6 pb-8 pt-6">
        <div className="aspect-[327/204] rounded-[16px] bg-[#ecebf4]" />
        <div className="grid grid-cols-3 gap-3">
          <div className="h-[104px] rounded-[16px] bg-[#f4f3fa]" />
          <div className="h-[104px] rounded-[16px] bg-[#f4f3fa]" />
          <div className="h-[104px] rounded-[16px] bg-[#f4f3fa]" />
          <div className="h-[104px] rounded-[16px] bg-[#f4f3fa]" />
          <div className="h-[104px] rounded-[16px] bg-[#f4f3fa]" />
          <div className="h-[104px] rounded-[16px] bg-[#f4f3fa]" />
        </div>
        <div className="h-48 rounded-2xl bg-[#f4f3fa]" />
      </div>
    </div>
  );
}
