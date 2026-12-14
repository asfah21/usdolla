import { jsonError } from '@/lib/api';
import { createSession, demoAccountEmail, isDemoAccount } from '@/lib/auth';
import { getUserByEmail } from '@/lib/dal';

export async function POST(request: Request) {
  let demo: unknown;

  try {
    const body = await request.json();
    demo = body?.demo;
  } catch {
    return jsonError('A demo account is required.');
  }

  if (!isDemoAccount(demo)) {
    return jsonError('A demo account is required.');
  }

  const user = await getUserByEmail(demoAccountEmail(demo));
  if (!user) {
    return jsonError('Demo account not found. Run "npm run db:seed" first.', 404);
  }

  await createSession(user.id);

  return Response.json({ ok: true, redirectTo: '/' });
}
