import bcrypt from 'bcryptjs';

import { db } from '@/prisma/db';
import { jsonError, readJsonBody } from '@/lib/api';
import { createSession } from '@/lib/auth';
import { getUserByEmail } from '@/lib/dal';
import { isMasterInviteCode, normalizeInviteCode } from '@/lib/invites';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type InviteFailure = 'invalid-invite' | 'invite-used' | 'invite-expired';

class InviteError extends Error {
  constructor(readonly reason: InviteFailure) {
    super(reason);
    this.name = 'InviteError';
  }
}

const INVITE_FAILURES: Record<InviteFailure, [message: string, status: number]> = {
  'invalid-invite': ['Invalid invite code. Ask an admin for a new code.', 403],
  'invite-used': ['This invite code has already been used.', 403],
  'invite-expired': [
    'This invite code has expired. Ask an admin for a new one.',
    403,
  ],
};

export async function POST(request: Request) {
  const body = await readJsonBody(request);

  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  const inviteCode =
    typeof body?.inviteCode === 'string' ? normalizeInviteCode(body.inviteCode) : '';

  if (name.length < 2) {
    return jsonError('Please enter your full name.');
  }

  if (!EMAIL_PATTERN.test(email)) {
    return jsonError('Please enter a valid email address.');
  }

  if (password.length < 8) {
    return jsonError('Password must be at least 8 characters.');
  }

  if (!inviteCode) {
    return jsonError('An invite code is required.', 403);
  }

  const existingUser = await getUserByEmail(email);
  if (existingUser) {
    return jsonError('An account with that email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  let user;

  try {
    user = await db.transaction(async (tx) => {
      const lockedRows = await tx.query(
        tx.sql.public.InviteCode.select('id', 'usedAt', 'expiresAt')
          .where((field, fns) => fns.eq(field.code, inviteCode))
          .forUpdate()
          .build(),
      );

      const invite = lockedRows[0];

      if (invite) {
        if (invite.usedAt) {
          throw new InviteError('invite-used');
        }

        if (invite.expiresAt.getTime() <= Date.now()) {
          throw new InviteError('invite-expired');
        }

        const created = await tx.orm.public.User.create({
          email,
          name,
          passwordHash,
          inviteCode,
        });

        await tx.orm.public.InviteCode.where({ id: invite.id }).update({
          usedAt: new Date(),
          usedById: created.id,
        });

        return created;
      }

      if (!isMasterInviteCode(inviteCode)) {
        throw new InviteError('invalid-invite');
      }

      return tx.orm.public.User.create({
        email,
        name,
        passwordHash,
        inviteCode,
      });
    });
  } catch (error) {
    if (error instanceof InviteError) {
      const [message, status] = INVITE_FAILURES[error.reason];

      return jsonError(message, status);
    }

    return jsonError('Could not create your account. Please try again.', 500);
  }

  await createSession(user.id);

  return Response.json({ ok: true, redirectTo: '/' }, { status: 201 });
}
