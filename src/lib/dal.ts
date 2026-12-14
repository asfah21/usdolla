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

export async function getHistoryForUser(userId: string): Promise<HistoryEntry[]> {
  const [incoming, outgoing] = await Promise.all([
    db.orm.public.Transaction.where({ receiverId: userId })
      .include('sender')
      .orderBy((tx) => tx.createdAt.desc())
      .limit(HISTORY_LIMIT)
      .all(),
    db.orm.public.Transaction.where({ senderId: userId })
      .include('receiver')
      .orderBy((tx) => tx.createdAt.desc())
      .limit(HISTORY_LIMIT)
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
    .slice(0, HISTORY_LIMIT);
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
