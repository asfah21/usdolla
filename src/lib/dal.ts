import 'server-only';

import { db } from '@/prisma/db';
import { decimalToCents } from '@/lib/money';

export type TxType = 'TOPUP' | 'TRANSFER' | 'ADMIN_ADJUST';

export type HistoryEntry = {
  id: string;
  type: TxType;
  direction: 'in' | 'out';
  amountCents: bigint;
  note: string | null;
  createdAt: Date;
  counterpartyName: string;
  counterpartyEmail: string | null;
};

export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  balanceCents: bigint;
  createdAt: Date;
};

export type TransferRecipient = {
  id: string;
  name: string;
  email: string;
};

const HISTORY_LIMIT = 25;

function toTxType(value: string): TxType {
  return value === 'TOPUP' || value === 'ADMIN_ADJUST' ? value : 'TRANSFER';
}

export async function getUserByEmail(email: string) {
  return db.orm.public.User.where({ email }).first();
}

export async function getUserById(id: string) {
  return db.orm.public.User.where({ id }).first();
}

export async function getHistoryForUser(
  userId: string,
  options: { limit?: number } = {},
): Promise<HistoryEntry[]> {
  const limit = Math.min(Math.max(options.limit ?? HISTORY_LIMIT, 1), 200);

  const [incoming, outgoing] = await Promise.all([
    db.orm.public.Transaction.where({ receiverId: userId })
      .include('sender')
      .orderBy((tx) => tx.createdAt.desc())
      .limit(limit)
      .all(),
    db.orm.public.Transaction.where({ senderId: userId })
      .include('receiver')
      .orderBy((tx) => tx.createdAt.desc())
      .limit(limit)
      .all(),
  ]);

  const entries: HistoryEntry[] = [];

  for (const tx of incoming) {
    const type = toTxType(tx.type);
    entries.push({
      id: tx.id,
      type,
      direction: 'in',
      amountCents: decimalToCents(String(tx.amount)),
      note: tx.note,
      createdAt: tx.createdAt,
      counterpartyName: tx.sender?.name ?? (type === 'TOPUP' ? 'Sandbox Top-up' : 'Admin'),
      counterpartyEmail: tx.sender?.email ?? null,
    });
  }

  for (const tx of outgoing) {
    const type = toTxType(tx.type);
    entries.push({
      id: tx.id,
      type,
      direction: 'out',
      amountCents: decimalToCents(String(tx.amount)),
      note: tx.note,
      createdAt: tx.createdAt,
      counterpartyName: tx.receiver.name,
      counterpartyEmail: tx.receiver.email,
    });
  }

  return entries
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit);
}

export async function listUsersForAdmin(): Promise<AdminUserRow[]> {
  const users = await db.orm.public.User.orderBy((user) => user.createdAt.asc()).all();

  return users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    isAdmin: user.isAdmin,
    balanceCents: decimalToCents(String(user.balance)),
    createdAt: user.createdAt,
  }));
}

export async function listTransferRecipients(
  userId: string,
  query = '',
): Promise<TransferRecipient[]> {
  const users = await db.orm.public.User.orderBy((user) => user.createdAt.asc()).all();
  const needle = query.trim().toLowerCase();

  return users
    .filter((user) => user.id !== userId)
    .filter((user) => {
      if (!needle) {
        return true;
      }

      return (
        user.name.toLowerCase().includes(needle) ||
        user.email.toLowerCase().includes(needle)
      );
    })
    .slice(0, 12)
    .map((user) => ({ id: user.id, name: user.name, email: user.email }));
}

export type InviteStatus = 'active' | 'used' | 'expired';

export type InviteRow = {
  id: string;
  code: string;
  note: string | null;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
  status: InviteStatus;
  createdByName: string | null;
  usedByName: string | null;
};

export function inviteStatus(
  invite: { usedAt: Date | null; expiresAt: Date },
  now: number = Date.now(),
): InviteStatus {
  if (invite.usedAt) {
    return 'used';
  }

  return invite.expiresAt.getTime() <= now ? 'expired' : 'active';
}

export async function countTransactions(): Promise<number> {
  const result = await db.orm.public.Transaction.aggregate((aggregate) => ({
    total: aggregate.count(),
  }));

  return result.total;
}

export async function listInvites(limit = 100): Promise<InviteRow[]> {
  const invites = await db.orm.public.InviteCode.include('createdBy')
    .include('usedBy')
    .orderBy((invite) => invite.createdAt.desc())
    .limit(limit)
    .all();

  return invites.map((invite) => ({
    id: invite.id,
    code: invite.code,
    note: invite.note,
    expiresAt: invite.expiresAt,
    usedAt: invite.usedAt,
    createdAt: invite.createdAt,
    status: inviteStatus(invite),
    createdByName: invite.createdBy?.name ?? null,
    usedByName: invite.usedBy?.name ?? null,
  }));
}

