import { jsonError } from '@/lib/api';
import {
  createSession,
  demoAccountEmail,
  isDemoAccount,
  isDemoLoginAllowed,
} from '@/lib/auth';
import { getUserByEmail } from '@/lib/dal';

export async function POST(request: Request) {
  if (!isDemoLoginAllowed()) {
    return jsonError('Demo login is disabled.', 404);
  }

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
