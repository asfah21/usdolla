import bcrypt from 'bcryptjs';

import { jsonError, readJsonBody } from '@/lib/api';
import { createSession } from '@/lib/auth';
import { getUserByEmail } from '@/lib/dal';

export async function POST(request: Request) {
  const body = await readJsonBody(request);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!email || !password) {
    return jsonError('Email and password are required.');
  }

  const user = await getUserByEmail(email);
  if (!user) {
    return jsonError('Invalid email or password.', 401);
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    return jsonError('Invalid email or password.', 401);
  }

  await createSession(user.id);

  return Response.json({ ok: true, redirectTo: user.isAdmin ? '/admin' : '/' });
}
