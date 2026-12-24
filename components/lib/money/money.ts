export interface MoneyFormat {
  /** Show a plus sign on gains. Losses always show a minus sign. */
  signed?: boolean;
  /** Shorten thousands and millions: $1.2M. */
  compact?: boolean;
}

export interface PercentFormat {
  /** Show a plus sign on gains. Losses always show a minus sign. */
  signed?: boolean;
  /** Digits after the decimal point. Defaults to 2. */
  digits?: number;
}

const wholeDollars = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } as const;
const minus = '\u2212';

/** Formats an amount in whole dollars: 12345.6 becomes $12,346. */
export function formatMoney(amount: number, { signed = false, compact = false }: MoneyFormat = {}): string {
  const format = new Intl.NumberFormat('en-US', {
    ...wholeDollars,
    ...(compact && { notation: 'compact', maximumFractionDigits: 1 }),
  });
  return withSign(amount, signed, format);
}

/** Formats a share price with cents: 182.4 becomes 182.40. */
export function formatPrice(price: number): string {
  return withSign(price, false, new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
}

/** Formats a fraction as a percentage: 0.05 becomes 5.00%. */
export function formatPercent(fraction: number, { signed = false, digits = 2 }: PercentFormat = {}): string {
  const format = new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return withSign(fraction, signed, format);
}

/** Formats a number of shares: 1200 becomes 1,200. */
export function formatQuantity(quantity: number): string {
  return withSign(quantity, false, new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }));
}

/** Rounds a dollar amount to whole cents. */
export function roundToCents(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function withSign(value: number, signed: boolean, format: Intl.NumberFormat): string {
  const text = format.format(Math.abs(value));
  // A value that rounds to zero gets no sign, so the UI never shows a red "-$0".
  const isZero = !/[1-9]/.test(text);
  if (isZero) return text;
  if (value < 0) return `${minus}${text}`;
  return signed ? `+${text}` : text;
}
