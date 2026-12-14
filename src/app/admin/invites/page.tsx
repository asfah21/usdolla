import { Suspense } from "react";

import { AppNav } from "@/components/app-nav";
import { PageHeader } from "@/components/app-header";
import { AdminCreateInviteForm } from "@/components/admin-create-invite-form";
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
  expired: "bg-[#f1f1f7] text-muted",
};

export default function AdminInvitesPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col bg-[#f7f7fc] pb-28">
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
      <PageHeader
        title="Invite codes"
        subtitle="Single-use codes for the closed test. Each code expires within 24 hours and stops working after one registration."
        backHref="/admin"
        backLabel="Admin console"
      />

      <div className="-mt-8 flex-1 space-y-5 rounded-t-[30px] bg-[#f7f7fc] px-5 pb-8 pt-10">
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
              className="text-[15px] font-semibold tracking-tight"
            >
              Recent codes
            </h2>
            <span className="text-[10px] font-medium text-muted">
              {invites.length} total
            </span>
          </div>

          {invites.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border-subtle bg-white px-4 py-8 text-center text-[11px] text-muted">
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

      <AppNav isAdmin />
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
        : "text-muted";

  return (
    <div className="rounded-2xl border border-border-subtle/70 bg-white p-3.5 shadow-[0_18px_40px_-40px_rgba(23,23,43,0.6)]">
      <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
        {label}
      </p>
      <p className={`mt-1 text-xl font-semibold tabular-nums ${valueClass}`}>
        {value}
      </p>
    </div>
  );
}

function InviteCard({ invite }: { invite: InviteRow }) {
  const status = invite.status;

  return (
    <li className="rounded-2xl border border-border-subtle/70 bg-white p-4 shadow-[0_18px_44px_-42px_rgba(23,23,43,0.6)]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold tracking-[0.12em] text-foreground">
          {invite.code}
        </p>
        <span
          className={`rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] ${STATUS_CLASSES[status]}`}
        >
          {STATUS_LABELS[status]}
        </span>
      </div>

      <p className="mt-1.5 text-[10px] leading-relaxed text-muted">
        {status === "used" && invite.usedAt
          ? `Used ${dateTimeFormatter.format(invite.usedAt)} by ${invite.usedByName ?? "a tester"}`
          : status === "expired"
            ? `Expired ${dateTimeFormatter.format(invite.expiresAt)}`
            : `Expires ${dateTimeFormatter.format(invite.expiresAt)}`}
      </p>

      {invite.note ? (
        <p className="mt-1 text-[10px] italic text-muted">“{invite.note}”</p>
      ) : null}

      <p className="mt-1.5 border-t border-border-subtle/60 pt-1.5 text-[9px] font-medium uppercase tracking-[0.08em] text-muted/70">
        Created by {invite.createdByName ?? "an admin"} ·{" "}
        {dateTimeFormatter.format(invite.createdAt)}
      </p>
    </li>
  );
}

function InvitesSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="h-48 bg-brand" />
      <div className="-mt-8 space-y-4 rounded-t-[30px] bg-[#f7f7fc] px-5 pb-8 pt-6">
        <div className="grid grid-cols-3 gap-2.5">
          <div className="h-20 rounded-2xl bg-white" />
          <div className="h-20 rounded-2xl bg-white" />
          <div className="h-20 rounded-2xl bg-white" />
        </div>
        <div className="h-80 rounded-2xl bg-white" />
        <div className="h-24 rounded-2xl bg-white" />
        <div className="h-24 rounded-2xl bg-white" />
      </div>
    </div>
  );
}
