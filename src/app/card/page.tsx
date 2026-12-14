import type { Metadata } from "next";
import { Suspense } from "react";

import { AppNav } from "@/components/app-nav";
import { ScreenHeader } from "@/components/screen-header";
import { requireUser } from "@/lib/auth";
import { formatCents } from "@/lib/money";

export const metadata: Metadata = {
  title: "Card · USDolla",
};

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <span className="text-[14px] text-[#979797]">{label}</span>
      <span className="text-right text-[14px] font-semibold text-brand">{value}</span>
    </div>
  );
}

export default function CardPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-1 flex-col bg-brand">
      <ScreenHeader title="Card" backHref="/settings" />
      <Suspense fallback={<CardSkeleton />}>
        <CardContent />
      </Suspense>
      <AppNav />
    </main>
  );
}

async function CardContent() {
  const user = await requireUser();

  return (
    <div className="relative flex-1 rounded-t-[30px] bg-white px-6 pb-28 pt-6">
      <div className="divide-y divide-[#f2f1f8] border-y border-[#f2f1f8]">
        <DetailRow label="Name" value={user.name} />
        <DetailRow label="Card number" value="•••• •••• 2026" />
        <DetailRow label="Type" value="DUSD sandbox" />
        <DetailRow label="Valid from" value="—" />
        <DetailRow label="Available balance" value={formatCents(user.balanceCents)} />
      </div>

      <p className="mt-12 text-center text-[12px] font-medium text-pink">
        Sandbox preview — no real card is issued.
      </p>
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="flex-1 animate-pulse rounded-t-[30px] bg-white px-6 pb-28 pt-6" aria-hidden="true">
      <div className="h-72 rounded-2xl bg-[#f4f3fa]" />
    </div>
  );
}
