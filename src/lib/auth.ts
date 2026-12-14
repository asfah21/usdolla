import 'server-only';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SignJWT, jwtVerify } from 'jose';

import { db } from '@/prisma/db';
import { decimalToCents } from '@/lib/money';

export const SESSION_COOKIE = 'session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export type CurrentUser = {
  id: string;
  email: string;
  name: string;
  isAdmin: boolean;
  balanceCents: bigint;
};

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is not set. Add it to .env before starting the app.');
  }

  return new TextEncoder().encode(secret);
}

export async function createSession(userId: string): Promise<void> {
  const token = await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSessionUserId(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ['HS256'],
    });

    return typeof payload.sub === 'string' ? payload.sub : null;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const userId = await getSessionUserId();
  if (!userId) {
    return null;
  }

  const user = await db.orm.public.User.where({ id: userId }).first();
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    isAdmin: user.isAdmin,
    balanceCents: decimalToCents(String(user.balance)),
  };
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  return user;
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (!user.isAdmin) {
    redirect('/');
  }

  return user;
}

const DEMO_ACCOUNTS = {
  alex: 'alex@usdolla.test',
  admin: 'admin@usdolla.test',
} as const;

export type DemoAccount = keyof typeof DEMO_ACCOUNTS;

export function isDemoAccount(value: unknown): value is DemoAccount {
  return value === 'alex' || value === 'admin';
}

/**
 * Demo login is a closed-test convenience only. It is opt-in in production
 * and enabled by default in development.
 */
export function isDemoLoginAllowed(): boolean {
  const flag = process.env.ALLOW_DEMO_LOGIN;

  if (flag === 'true') {
    return true;
  }

  if (flag === 'false') {
    return false;
  }

  return process.env.NODE_ENV !== 'production';
}

export function demoAccountEmail(account: DemoAccount): string {
  return DEMO_ACCOUNTS[account];
}
