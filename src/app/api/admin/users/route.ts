import bcrypt from 'bcryptjs';

import { db } from '@/prisma/db';
import { jsonError, readJsonBody } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import { getUserByEmail } from '@/lib/dal';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const admin = await getCurrentUser();
  if (!admin) {
    return jsonError('You must be signed in.', 401);
  }

  if (!admin.isAdmin) {
    return jsonError('Admin access required.', 403);
  }

  const body = await readJsonBody(request);

  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  const isAdmin = body?.isAdmin === true;

  if (name.length < 2) {
    return jsonError('Please enter the tester’s full name.');
  }

  if (!EMAIL_PATTERN.test(email)) {
    return jsonError('Please enter a valid email address.');
  }

  if (password.length < 8) {
    return jsonError('Temporary password must be at least 8 characters.');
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
      isAdmin,
      inviteCode: 'ADMIN_CREATED',
    });

    return Response.json(
      {
        ok: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          isAdmin: user.isAdmin,
        },
      },
      { status: 201 },
    );
  } catch {
    return jsonError('Could not create the account. Please try again.', 500);
  }
}
