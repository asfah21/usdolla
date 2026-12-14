import { randomBytes } from 'node:crypto';

import { db } from '@/prisma/db';
import { jsonError, readJsonBody } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import {
  DEFAULT_INVITE_DURATION_HOURS,
  INVITE_CODE_PATTERN,
  isMasterInviteCode,
  isValidInviteDuration,
  normalizeInviteCode,
} from '@/lib/invites';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateInviteCode(): string {
  const bytes = randomBytes(8);
  let body = '';

  for (let index = 0; index < 8; index += 1) {
    body += CODE_ALPHABET[bytes[index] % CODE_ALPHABET.length];
    if (index === 3) {
      body += '-';
    }
  }

  return `USD-${body}`;
}

export async function POST(request: Request) {
  const admin = await getCurrentUser();
  if (!admin) {
    return jsonError('You must be signed in.', 401);
  }

  if (!admin.isAdmin) {
    return jsonError('Admin access required.', 403);
  }

  const body = await readJsonBody(request);

  const rawCode = typeof body?.code === 'string' ? normalizeInviteCode(body.code) : '';
  const note = typeof body?.note === 'string' ? body.note.trim().slice(0, 80) : '';
  const durationHours =
    body?.durationHours === undefined
      ? DEFAULT_INVITE_DURATION_HOURS
      : body.durationHours;

  if (!isValidInviteDuration(durationHours)) {
    return jsonError('Invite validity must be between 30 minutes and 24 hours.');
  }

  if (rawCode && !INVITE_CODE_PATTERN.test(rawCode)) {
    return jsonError('Use 3–32 letters, numbers, or dashes for the code.');
  }

  if (rawCode && isMasterInviteCode(rawCode)) {
    return jsonError('That code is reserved. Choose another one.', 409);
  }

  let code = rawCode;

  if (code) {
    const existing = await db.orm.public.InviteCode.where({ code }).first();
    if (existing) {
      return jsonError('That invite code already exists.', 409);
    }
  } else {
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const candidate = generateInviteCode();
      const existing = await db.orm.public.InviteCode.where({ code: candidate }).first();

      if (!existing) {
        code = candidate;
        break;
      }
    }

    if (!code) {
      return jsonError('Could not generate a unique code. Please try again.', 500);
    }
  }

  const expiresAt = new Date(Date.now() + durationHours * 60 * 60 * 1000);

  try {
    const invite = await db.orm.public.InviteCode.create({
      code,
      note: note || null,
      expiresAt,
      createdById: admin.id,
    });

    return Response.json(
      {
        ok: true,
        invite: {
          code: invite.code,
          expiresAt: invite.expiresAt.toISOString(),
          durationHours,
        },
      },
      { status: 201 },
    );
  } catch {
    return jsonError('Could not create the invite code. Please try again.', 500);
  }
}
