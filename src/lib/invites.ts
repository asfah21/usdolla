import 'server-only';

export const INVITE_CODE_PATTERN = /^[A-Z0-9-]{3,32}$/;
export const MAX_INVITE_DURATION_HOURS = 24;
export const MIN_INVITE_DURATION_HOURS = 0.5;
export const DEFAULT_INVITE_DURATION_HOURS = 24;

export function normalizeInviteCode(value: string): string {
  return value.trim().toUpperCase();
}

/**
 * The legacy shared code from `INVITE_CODE` keeps working as a master code so
 * the closed-test demo never locks out. Matching is case-insensitive.
 */
export function isMasterInviteCode(value: string): boolean {
  const master = (process.env.INVITE_CODE ?? '').trim();
  if (!master) {
    return false;
  }

  const candidate = value.trim();

  return candidate === master || candidate.toUpperCase() === master.toUpperCase();
}

export function isValidInviteDuration(hours: unknown): hours is number {
  return (
    typeof hours === 'number' &&
    Number.isFinite(hours) &&
    hours >= MIN_INVITE_DURATION_HOURS &&
    hours <= MAX_INVITE_DURATION_HOURS
  );
}
