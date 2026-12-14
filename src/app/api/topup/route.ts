import { db } from '@/prisma/db';
import { jsonError, readJsonBody } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import {
  MAX_TOPUP_CENTS,
  MIN_TOPUP_CENTS,
  centsToDecimal,
  decimalToCents,
  parseAmountToCents,
} from '@/lib/money';

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return jsonError('You must be signed in.', 401);
  }

  const body = await readJsonBody(request);
  const amountCents = parseAmountToCents(body?.amount);

  if (
    amountCents === null ||
    amountCents < MIN_TOPUP_CENTS ||
    amountCents > MAX_TOPUP_CENTS
  ) {
    return jsonError('Enter an amount between $1.00 and $10,000.00.');
  }

  try {
    const newBalance = await db.transaction(async (tx) => {
      const lockedRows = await tx.query(
        tx.sql.public.User
          .select('id', 'balance')
          .where((field, fns) => fns.eq(field.id, user.id))
          .forUpdate()
          .build(),
      );

      const lockedUser = lockedRows[0];
      if (!lockedUser) {
        throw new Error('missing-user');
      }

      const updatedCents =
        decimalToCents(String(lockedUser.balance)) + amountCents;

      await tx.orm.public.User.where({ id: user.id }).update({
        balance: centsToDecimal(updatedCents),
      });

      await tx.orm.public.Transaction.create({
        receiverId: user.id,
        type: 'TOPUP',
        amount: centsToDecimal(amountCents),
        note: 'Sandbox top-up',
      });

      return updatedCents;
    });

    return Response.json({ ok: true, balance: centsToDecimal(newBalance) });
  } catch {
    return jsonError('Top-up failed. Please try again.', 500);
  }
}
