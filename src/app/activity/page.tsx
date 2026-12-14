import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AppNav } from "@/components/app-nav";
import { ScreenHeader } from "@/components/screen-header";
import { TransactionList } from "@/components/transaction-list";
import { requireUser } from "@/lib/auth";
import { getHistoryForUser } from "@/lib/dal";
import { formatCents } from "@/lib/money";

export const metadata: Metadata = {
  title: "Activity · USDolla",
};

type Filter = "all" | "in" | "out";

const TABS: { key: Filter; label: string; href: string }[] = [
  { key: "all", label: "All", href: "/activity" },
  { key: "in", label: "In", href: "/activity?filter=in" },
  { key: "out", label: "Out", href: "/activity?filter=out" },
];

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-1 flex-col bg-brand">
      <ScreenHeader title="Activity" backHref="/" />
      <Suspense fallback={<ActivitySkeleton />}>
        <ActivityContent searchParams={searchParams} />
      </Suspense>
      <AppNav />
    </main>
  );
}

async function ActivityContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const raw = typeof params.filter === "string" ? params.filter : "all";
  const filter: Filter = raw === "in" || raw === "out" ? raw : "all";

  const all = await getHistoryForUser(user.id, { limit: 100 });
  const entries =
    filter === "all" ? all : all.filter((entry) => entry.direction === filter);

  let inCents = 0n;
  let outCents = 0n;
  for (const entry of all) {
    if (entry.direction === "in") {
      inCents += entry.amountCents;
    } else {
      outCents += entry.amountCents;
    }
  }

  return (
    <div className="relative flex-1 rounded-t-[30px] bg-white px-6 pb-28 pt-6">
      <div className="grid grid-cols-3 divide-x divide-[#ececf4] rounded-[16px] bg-[#faf9ff] py-4 text-center">
        <div className="px-1">
          <p className="text-[12px] text-[#979797]">Balance</p>
          <p className="mt-0.5 text-[14px] font-semibold text-brand tabular-nums">
            {formatCents(user.balanceCents)}
          </p>
        </div>
        <div className="px-1">
          <p className="text-[12px] text-[#979797]">In</p>
          <p className="mt-0.5 text-[14px] font-semibold text-brand tabular-nums">
            +{formatCents(inCents)}
          </p>
        </div>
        <div className="px-1">
          <p className="text-[12px] text-[#979797]">Out</p>
          <p className="mt-0.5 text-[14px] font-semibold text-pink tabular-nums">
            −{formatCents(outCents)}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2">
        {TABS.map((tab) => {
          const active = filter === tab.key;

          return (
            <Link
              key={tab.key}
              href={tab.href}
              className={`inline-flex h-11 items-center justify-center rounded-[15px] text-[14px] font-medium transition ${
                active
                  ? "bg-brand text-white shadow-[0_10px_22px_-16px_rgba(54,41,183,0.9)]"
                  : "bg-[#f7f6fb] text-[#979797] hover:text-brand"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <div className="mt-6">
        <TransactionList entries={entries} />
      </div>
    </div>
  );
}

function ActivitySkeleton() {
  return (
    <div className="flex-1 animate-pulse rounded-t-[30px] bg-white px-6 pb-28 pt-6" aria-hidden="true">
      <div className="h-20 rounded-[16px] bg-[#f4f3fa]" />
      <div className="mt-5 grid grid-cols-3 gap-2">
        <div className="h-11 rounded-[15px] bg-[#f4f3fa]" />
        <div className="h-11 rounded-[15px] bg-[#f4f3fa]" />
        <div className="h-11 rounded-[15px] bg-[#f4f3fa]" />
      </div>
      <div className="mt-6 h-48 rounded-2xl bg-[#f4f3fa]" />
    </div>
  );
}
