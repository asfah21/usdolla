import { db } from '@/prisma/db';
import { jsonError, readJsonBody } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import { getUserById } from '@/lib/dal';
import { centsToDecimal, decimalToCents, parseAmountToCents } from '@/lib/money';

export async function POST(request: Request) {
  const admin = await getCurrentUser();
  if (!admin) {
    return jsonError('You must be signed in.', 401);
  }

  if (!admin.isAdmin) {
    return jsonError('Admin access required.', 403);
  }

  const body = await readJsonBody(request);
  const userId = typeof body?.userId === 'string' ? body.userId : '';
  const direction = body?.direction === 'credit' || body?.direction === 'debit' ? body.direction : null;
  const note = typeof body?.note === 'string' ? body.note.trim().slice(0, 140) : '';
  const amountCents = parseAmountToCents(body?.amount);

  if (!userId || !direction) {
    return jsonError('Select a user and a credit or debit action.');
  }

  if (amountCents === null) {
    return jsonError('Enter a valid amount with at most two decimals.');
  }

  if (note.length < 2) {
    return jsonError('Add a reason for this adjustment.');
  }

  const target = await getUserById(userId);
  if (!target) {
    return jsonError('User not found.', 404);
  }

  try {
    const newBalance = await db.transaction(async (tx) => {
      const accountIds = direction === 'debit' ? [target.id, admin.id] : [target.id];

      const lockedRows = await tx.query(
        tx.sql.public.User
          .select('id', 'balance')
          .where((field, fns) => fns.in(field.id, accountIds))
          .forUpdate()
          .build(),
      );

      const targetRow = lockedRows.find((row) => row.id === target.id);
      if (!targetRow) {
        throw new Error('missing-user');
      }

      const targetBalance = decimalToCents(String(targetRow.balance));
      const targetAfter =
        direction === 'credit' ? targetBalance + amountCents : targetBalance - amountCents;

      if (targetAfter < 0n) {
        throw new Error('insufficient-funds');
      }

      await tx.orm.public.User.where({ id: target.id }).update({
        balance: centsToDecimal(targetAfter),
      });

      await tx.orm.public.Transaction.create({
        senderId: direction === 'debit' ? target.id : null,
        receiverId: direction === 'debit' ? admin.id : target.id,
        type: 'ADMIN_ADJUST',
        amount: centsToDecimal(amountCents),
        note: `${direction === 'credit' ? 'Credit' : 'Debit'} by admin: ${note}`,
      });

      return targetAfter;
    });

    return Response.json({ ok: true, balance: centsToDecimal(newBalance) });
  } catch (error) {
    if (error instanceof Error && error.message === 'insufficient-funds') {
      return jsonError('This debit would push the balance below $0.00.', 422);
    }

    return jsonError('Adjustment failed. Please try again.', 500);
  }
}
