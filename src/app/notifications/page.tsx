import type { Metadata } from "next";
import { Suspense } from "react";

import { DesignIcon, type DesignIconName } from "@/components/design-icon";
import { ScreenHeader } from "@/components/screen-header";
import { requireUser } from "@/lib/auth";
import {
  getNotificationsForUser,
  type NotificationKind,
} from "@/lib/notifications";

export const metadata: Metadata = {
  title: "Notifications · USDolla",
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const KIND_META: Record<
  NotificationKind,
  { icon: DesignIconName; color: string; tint: string }
> = {
  incoming: { icon: "receive", color: "#0890fe", tint: "bg-[#e6f3ff]" },
  topup: { icon: "wallet", color: "#3629b7", tint: "bg-brand-soft" },
  admin: { icon: "receipt", color: "#d98a00", tint: "bg-[#fff4e0]" },
  invite: { icon: "invites", color: "#ff4267", tint: "bg-[#ffe8ee]" },
  tester: { icon: "invites", color: "#0f9e84", tint: "bg-[#e4faf5]" },
};

export default function NotificationsPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-1 flex-col bg-brand">
      <ScreenHeader title="Notifications" backHref="/" />
      <Suspense fallback={<NotificationsSkeleton />}>
        <NotificationsContent />
      </Suspense>
    </main>
  );
}

async function NotificationsContent() {
  const user = await requireUser();
  const notifications = await getNotificationsForUser(user);

  return (
    <div className="relative flex-1 rounded-t-[30px] bg-white px-6 pb-10 pt-6">
      {notifications.length === 0 ? (
        <div className="flex flex-col items-center gap-2 pt-16 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-brand-soft">
            <DesignIcon name="bell" size={28} color="#3629b7" />
          </span>
          <p className="mt-2 text-[14px] font-medium text-[#343434]">
            No notifications yet
          </p>
          <p className="max-w-[16rem] text-[12px] leading-relaxed text-[#979797]">
            Incoming transfers, admin credits, and invite updates will show up here.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[#f2f1f8]">
          {notifications.map((notification) => {
            const meta = KIND_META[notification.kind];

            return (
              <li key={notification.id} className="flex items-start gap-3 py-4">
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-[13px] ${meta.tint}`}
                >
                  <DesignIcon name={meta.icon} size={20} color={meta.color} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium text-[#343434]">
                    {notification.title}
                  </p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-[#979797]">
                    {notification.body}
                  </p>
                  <p className="mt-1 text-[10px] text-[#cacaca]">
                    {dateFormatter.format(notification.at)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function NotificationsSkeleton() {
  return (
    <div className="flex-1 animate-pulse rounded-t-[30px] bg-white px-6 pb-10 pt-6" aria-hidden="true">
      <div className="space-y-4">
        <div className="h-16 rounded-2xl bg-[#f4f3fa]" />
        <div className="h-16 rounded-2xl bg-[#f4f3fa]" />
        <div className="h-16 rounded-2xl bg-[#f4f3fa]" />
      </div>
    </div>
  );
}
