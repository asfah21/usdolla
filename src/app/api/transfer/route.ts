import { db } from '@/prisma/db';
import { jsonError, readJsonBody } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import { getUserByEmail } from '@/lib/dal';
import {
  centsToDecimal,
  decimalToCents,
  formatCents,
  parseAmountToCents,
} from '@/lib/money';

export async function POST(request: Request) {
  const sender = await getCurrentUser();
  if (!sender) {
    return jsonError('You must be signed in.', 401);
  }

  const body = await readJsonBody(request);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const note = typeof body?.note === 'string' ? body.note.trim().slice(0, 140) : '';
  const amountCents = parseAmountToCents(body?.amount);

  if (!email) {
    return jsonError('Enter the recipient email address.');
  }

  if (amountCents === null) {
    return jsonError('Enter a valid amount with at most two decimals.');
  }

  const receiver = await getUserByEmail(email);
  if (!receiver) {
    return jsonError('No USDolla account uses that email.', 404);
  }

  if (receiver.id === sender.id) {
    return jsonError('You cannot send Digital US Dollas to yourself.');
  }

  try {
    const newBalance = await db.transaction(async (tx) => {
      const accountIds = [sender.id, receiver.id];

      const lockedRows = await tx.query(
        tx.sql.public.User
          .select('id', 'balance')
          .where((field, fns) => fns.in(field.id, accountIds))
          .forUpdate()
          .build(),
      );

      const senderRow = lockedRows.find((row) => row.id === sender.id);
      const receiverRow = lockedRows.find((row) => row.id === receiver.id);

      if (!senderRow || !receiverRow) {
        throw new Error('missing-account');
      }

      const senderBalance = decimalToCents(String(senderRow.balance));
      const receiverBalance = decimalToCents(String(receiverRow.balance));

      if (senderBalance < amountCents) {
        throw new Error('insufficient-funds');
      }

      const senderAfter = senderBalance - amountCents;
      const receiverAfter = receiverBalance + amountCents;

      await tx.orm.public.User.where({ id: sender.id }).update({
        balance: centsToDecimal(senderAfter),
      });
      await tx.orm.public.User.where({ id: receiver.id }).update({
        balance: centsToDecimal(receiverAfter),
      });

      await tx.orm.public.Transaction.create({
        senderId: sender.id,
        receiverId: receiver.id,
        type: 'TRANSFER',
        amount: centsToDecimal(amountCents),
        note: note || null,
      });

      return senderAfter;
    });

    return Response.json({ ok: true, balance: centsToDecimal(newBalance) });
  } catch (error) {
    if (error instanceof Error && error.message === 'insufficient-funds') {
      return jsonError(
        `Insufficient balance. You can send at most ${formatCents(sender.balanceCents)}.`,
        422,
      );
    }

    return jsonError('Transfer failed. Please try again.', 500);
  }
}
