import { Suspense } from "react";

import { AppNav } from "@/components/app-nav";
import { AdminCreateInviteForm } from "@/components/admin-create-invite-form";
import { ScreenHeader } from "@/components/screen-header";
import { requireAdmin } from "@/lib/auth";
import { listInvites, type InviteRow, type InviteStatus } from "@/lib/dal";

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const STATUS_LABELS: Record<InviteStatus, string> = {
  active: "Active",
  used: "Used",
  expired: "Expired",
};

const STATUS_CLASSES: Record<InviteStatus, string> = {
  active: "bg-[#e7f8f1] text-[#0f7a5c]",
  used: "bg-[#e6f3ff] text-[#0b6bcb]",
  expired: "bg-[#f1f1f7] text-[#979797]",
};

export default function AdminInvitesPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-1 flex-col bg-brand">
      <Suspense fallback={<InvitesSkeleton />}>
        <AdminInvitesContent />
      </Suspense>
    </main>
  );
}

async function AdminInvitesContent() {
  await requireAdmin();
  const invites = await listInvites();

  const counts: Record<InviteStatus, number> = { active: 0, used: 0, expired: 0 };
  for (const invite of invites) {
    counts[invite.status] += 1;
  }

  return (
    <>
      <ScreenHeader title="Invite codes" backHref="/admin" />

      <div className="relative flex-1 space-y-5 rounded-t-[30px] bg-white px-6 pb-28 pt-6">
        <p className="text-[12px] leading-relaxed text-[#979797]">
          Single-use codes for the closed test. Each code expires within 24 hours and
          stops working after one registration.
        </p>

        <div className="grid grid-cols-3 gap-2.5">
          <MetricCard label="Active" value={counts.active} tone="active" />
          <MetricCard label="Used" value={counts.used} tone="used" />
          <MetricCard label="Expired" value={counts.expired} tone="expired" />
        </div>

        <AdminCreateInviteForm />

        <section aria-labelledby="invite-list-heading" className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h2
              id="invite-list-heading"
              className="text-[16px] font-semibold tracking-tight"
            >
              Recent codes
            </h2>
            <span className="text-[12px] text-[#979797]">{invites.length} total</span>
          </div>

          {invites.length === 0 ? (
            <p className="rounded-[16px] border border-dashed border-[#ececf4] bg-white px-4 py-8 text-center text-[12px] text-[#979797]">
              No invite codes yet. Create the first one above.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {invites.map((invite) => (
                <InviteCard key={invite.id} invite={invite} />
              ))}
            </ul>
          )}
        </section>
      </div>

      <AppNav />
    </>
  );
}

function MetricCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: InviteStatus;
}) {
  const valueClass =
    tone === "active"
      ? "text-[#0f9e84]"
      : tone === "used"
        ? "text-blue"
        : "text-[#979797]";

  return (
    <div className="rounded-[16px] border border-[#f0eff7] bg-white p-3.5 shadow-[0_18px_40px_-40px_rgba(23,23,43,0.6)]">
      <p className="text-[12px] text-[#979797]">{label}</p>
      <p className={`mt-1 text-[20px] font-semibold tabular-nums ${valueClass}`}>
        {value}
      </p>
    </div>
  );
}

function InviteCard({ invite }: { invite: InviteRow }) {
  const status = invite.status;

  return (
    <li className="rounded-[16px] border border-[#f0eff7] bg-white p-4 shadow-[0_18px_44px_-42px_rgba(23,23,43,0.6)]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[14px] font-semibold tracking-[0.12em] text-[#343434]">
          {invite.code}
        </p>
        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${STATUS_CLASSES[status]}`}
        >
          {STATUS_LABELS[status]}
        </span>
      </div>

      <p className="mt-1.5 text-[12px] leading-relaxed text-[#979797]">
        {status === "used" && invite.usedAt
          ? `Used ${dateTimeFormatter.format(invite.usedAt)} by ${invite.usedByName ?? "a tester"}`
          : status === "expired"
            ? `Expired ${dateTimeFormatter.format(invite.expiresAt)}`
            : `Expires ${dateTimeFormatter.format(invite.expiresAt)}`}
      </p>

      {invite.note ? (
        <p className="mt-1 text-[12px] italic text-[#979797]">“{invite.note}”</p>
      ) : null}

      <p className="mt-1.5 border-t border-[#f2f1f8] pt-1.5 text-[10px] text-[#cacaca]">
        Created by {invite.createdByName ?? "an admin"} ·{" "}
        {dateTimeFormatter.format(invite.createdAt)}
      </p>
    </li>
  );
}

function InvitesSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="h-[106px] bg-brand" />
      <div className="flex-1 space-y-4 rounded-t-[30px] bg-white px-6 pb-8 pt-6">
        <div className="grid grid-cols-3 gap-2.5">
          <div className="h-20 rounded-[16px] bg-[#f4f3fa]" />
          <div className="h-20 rounded-[16px] bg-[#f4f3fa]" />
          <div className="h-20 rounded-[16px] bg-[#f4f3fa]" />
        </div>
        <div className="h-80 rounded-2xl bg-[#f4f3fa]" />
        <div className="h-24 rounded-2xl bg-[#f4f3fa]" />
        <div className="h-24 rounded-2xl bg-[#f4f3fa]" />
      </div>
    </div>
  );
}
