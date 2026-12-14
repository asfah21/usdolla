import 'server-only';

import type { CurrentUser } from '@/lib/auth';
import {
  getHistoryForUser,
  listInvites,
  listUsersForAdmin,
} from '@/lib/dal';
import { formatCents } from '@/lib/money';

export type NotificationKind =
  | 'incoming'
  | 'topup'
  | 'admin'
  | 'invite'
  | 'tester';

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  at: Date;
};

/**
 * Notifications are derived from existing events: incoming money for every
 * user, plus invite usage and new testers for admins. No extra table needed.
 */
export async function getNotificationsForUser(
  user: CurrentUser,
  limit = 10,
): Promise<AppNotification[]> {
  const [history, invites, users] = await Promise.all([
    getHistoryForUser(user.id, { limit }),
    user.isAdmin ? listInvites(limit) : Promise.resolve([]),
    user.isAdmin ? listUsersForAdmin() : Promise.resolve([]),
  ]);

  const items: AppNotification[] = [];

  for (const entry of history) {
    if (entry.direction !== 'in') {
      continue;
    }

    if (entry.type === 'TOPUP') {
      items.push({
        id: `tx-${entry.id}`,
        kind: 'topup',
        title: 'Top-up complete',
        body: `${formatCents(entry.amountCents)} added to your US Dolla balance`,
        at: entry.createdAt,
      });
      continue;
    }

    if (entry.type === 'ADMIN_ADJUST') {
      items.push({
        id: `tx-${entry.id}`,
        kind: 'admin',
        title: `Admin credit ${formatCents(entry.amountCents)}`,
        body: entry.note || 'Your balance was adjusted by an admin',
        at: entry.createdAt,
      });
      continue;
    }

    items.push({
      id: `tx-${entry.id}`,
      kind: 'incoming',
      title: `Received ${formatCents(entry.amountCents)}`,
      body: `From ${entry.counterpartyName}${entry.note ? ` · ${entry.note}` : ''}`,
      at: entry.createdAt,
    });
  }

  if (user.isAdmin) {
    for (const invite of invites) {
      if (invite.status === 'used' && invite.usedAt) {
        items.push({
          id: `invite-${invite.id}`,
          kind: 'invite',
          title: 'Invite code used',
          body: `${invite.code} · ${invite.usedByName ?? 'a tester'}`,
          at: invite.usedAt,
        });
      }
    }

    const testers = users.filter((row) => !row.isAdmin).slice(-5);
    for (const tester of testers) {
      items.push({
        id: `tester-${tester.id}`,
        kind: 'tester',
        title: 'New tester joined',
        body: `${tester.name} · ${tester.email}`,
        at: tester.createdAt,
      });
    }
  }

  return items
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, limit);
}
