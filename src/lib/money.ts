export const MIN_TOPUP_CENTS = 100n; // $1.00
export const MAX_TOPUP_CENTS = 1_000_000n; // $10,000.00

/**
 * Accepts "12", "12.5", "12.50" or a number and returns integer cents.
 * Returns null when the value is not a valid positive amount with at most
 * two decimal places.
 */
export function parseAmountToCents(value: unknown): bigint | null {
  if (typeof value !== 'string' && typeof value !== 'number') {
    return null;
  }

  const raw = String(value).trim();
  if (raw === '' || !/^\d+(\.\d{1,2})?$/.test(raw)) {
    return null;
  }

  const [whole, fraction = ''] = raw.split('.');
  const cents = BigInt(whole) * 100n + BigInt((fraction + '00').slice(0, 2));

  return cents > 0n ? cents : null;
}

/** Parses the decimal text Prisma returns for a numeric column. */
export function decimalToCents(value: string): bigint {
  const raw = String(value).trim();
  const negative = raw.startsWith('-');
  const unsigned = negative ? raw.slice(1) : raw;
  const [whole, fraction = ''] = unsigned.split('.');
  const cents = BigInt(whole || '0') * 100n + BigInt((fraction + '00').slice(0, 2));

  return negative ? -cents : cents;
}

/** Formats cents as a decimal string accepted by a numeric(15, 2) column. */
export function centsToDecimal(cents: bigint): string {
  const negative = cents < 0n;
  const absolute = negative ? -cents : cents;
  const whole = absolute / 100n;
  const fraction = (absolute % 100n).toString().padStart(2, '0');

  return `${negative ? '-' : ''}${whole}.${fraction}`;
}

function groupThousands(value: bigint): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** Formats cents as "$1,234.56". */
export function formatCents(cents: bigint): string {
  const negative = cents < 0n;
  const absolute = negative ? -cents : cents;
  const whole = groupThousands(absolute / 100n);
  const fraction = (absolute % 100n).toString().padStart(2, '0');

  return `${negative ? '-' : ''}$${whole}.${fraction}`;
}

/** Formats a decimal string from the database as "$1,234.56". */
export function formatDecimal(value: string): string {
  return formatCents(decimalToCents(value));
}
