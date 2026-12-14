import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { AdminCreateInviteForm } from "@/components/admin-create-invite-form";
import { SiteHeader } from "@/components/site-header";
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
  active: "bg-emerald/15 text-emerald",
  used: "bg-sky-500/10 text-sky-300",
  expired: "bg-white/5 text-muted",
};

export default function AdminInvitesPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-4 pb-12 pt-4">
      <Suspense fallback={<InvitesSkeleton />}>
        <AdminInvitesContent />
      </Suspense>
    </main>
  );
}

async function AdminInvitesContent() {
  const admin = await requireAdmin();
  const invites = await listInvites();

  const counts: Record<InviteStatus, number> = { active: 0, used: 0, expired: 0 };
  for (const invite of invites) {
    counts[invite.status] += 1;
  }

  return (
    <>
      <SiteHeader user={admin} />

      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Admin console
        </Link>
      </div>

      <header className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">Invite codes</h1>
        <p className="text-xs text-muted">
          Single-use codes for the closed test. Each code expires within 24 hours and stops
          working after one registration.
        </p>
      </header>

      <div className="grid grid-cols-3 gap-2">
        <MetricCard label="Active" value={counts.active} tone="emerald" />
        <MetricCard label="Used" value={counts.used} />
        <MetricCard label="Expired" value={counts.expired} />
      </div>

      <AdminCreateInviteForm />

      <section aria-labelledby="invite-list-heading" className="space-y-3">
        <h2 id="invite-list-heading" className="text-sm font-semibold">
          Recent codes
        </h2>

        {invites.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border-subtle bg-surface/60 px-4 py-6 text-center text-xs text-muted">
            No invite codes yet. Create the first one above.
          </p>
        ) : (
          <ul className="space-y-2">
            {invites.map((invite) => (
              <InviteCard key={invite.id} invite={invite} />
            ))}
          </ul>
        )}
      </section>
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
  tone?: "emerald";
}) {
  return (
    <div className="rounded-2xl border border-border-subtle bg-surface p-3">
      <p className="text-[10px] font-medium uppercase tracking-wide text-muted">{label}</p>
      <p
        className={`mt-1 font-mono text-xl font-semibold ${tone === "emerald" ? "text-emerald" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}

function InviteCard({ invite }: { invite: InviteRow }) {
  const status = invite.status;

  return (
    <li className="rounded-2xl border border-border-subtle bg-surface p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-sm font-semibold tracking-wide text-foreground">
          {invite.code}
        </p>
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${STATUS_CLASSES[status]}`}
        >
          {STATUS_LABELS[status]}
        </span>
      </div>

      <p className="mt-1 text-[11px] text-muted">
        {status === "used" && invite.usedAt
          ? `Used ${dateTimeFormatter.format(invite.usedAt)} by ${invite.usedByName ?? "a tester"}`
          : status === "expired"
            ? `Expired ${dateTimeFormatter.format(invite.expiresAt)}`
            : `Expires ${dateTimeFormatter.format(invite.expiresAt)}`}
      </p>

      {invite.note ? (
        <p className="mt-1 text-[11px] text-muted/80">“{invite.note}”</p>
      ) : null}

      <p className="mt-1 text-[10px] text-muted/60">
        Created by {invite.createdByName ?? "an admin"} ·{" "}
        {dateTimeFormatter.format(invite.createdAt)}
      </p>
    </li>
  );
}

function InvitesSkeleton() {
  return (
    <div className="animate-pulse space-y-5" aria-hidden="true">
      <div className="h-10 w-36 rounded-2xl bg-surface" />
      <div className="h-4 w-24 rounded-full bg-surface" />
      <div className="h-12 rounded-2xl bg-surface" />
      <div className="grid grid-cols-3 gap-2">
        <div className="h-16 rounded-2xl bg-surface" />
        <div className="h-16 rounded-2xl bg-surface" />
        <div className="h-16 rounded-2xl bg-surface" />
      </div>
      <div className="h-72 rounded-2xl bg-surface" />
      <div className="h-40 rounded-2xl bg-surface" />
    </div>
  );
}
