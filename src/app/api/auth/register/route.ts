import bcrypt from 'bcryptjs';

import { db } from '@/prisma/db';
import { jsonError, readJsonBody } from '@/lib/api';
import { createSession } from '@/lib/auth';
import { getUserByEmail } from '@/lib/dal';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const body = await readJsonBody(request);

  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  const inviteCode = typeof body?.inviteCode === 'string' ? body.inviteCode.trim() : '';

  if (name.length < 2) {
    return jsonError('Please enter your full name.');
  }

  if (!EMAIL_PATTERN.test(email)) {
    return jsonError('Please enter a valid email address.');
  }

  if (password.length < 8) {
    return jsonError('Password must be at least 8 characters.');
  }

  const expectedInviteCode = process.env.INVITE_CODE;
  if (!expectedInviteCode || inviteCode !== expectedInviteCode) {
    return jsonError('Invalid invite code. USDolla is closed-test only.', 403);
  }

  const existingUser = await getUserByEmail(email);
  if (existingUser) {
    return jsonError('An account with that email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await db.orm.public.User.create({
      email,
      name,
      passwordHash,
      inviteCode,
    });

    await createSession(user.id);

    return Response.json({ ok: true, redirectTo: '/' }, { status: 201 });
  } catch {
    return jsonError('Could not create your account. Please try again.', 500);
  }
}
