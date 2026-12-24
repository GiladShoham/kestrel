import { describe, expect, it } from 'vitest';
import { formatMoney, formatPercent, formatPrice, formatQuantity, roundToCents } from './index';

describe('money', () => {
  it('formats whole dollars', () => {
    expect(formatMoney(12345.6)).toBe('$12,346');
    expect(formatMoney(1_240_000, { compact: true })).toBe('$1.2M');
  });

  it('signs gains only when asked and losses always', () => {
    expect(formatMoney(250)).toBe('$250');
    expect(formatMoney(250, { signed: true })).toBe('+$250');
    expect(formatMoney(-250)).toBe('\u2212$250');
  });

  it('leaves a value that rounds to zero unsigned', () => {
    expect(formatMoney(-0.2, { signed: true })).toBe('$0');
    expect(formatPercent(0.00001, { signed: true })).toBe('0.00%');
  });

  it('treats percentages as fractions', () => {
    expect(formatPercent(0.05)).toBe('5.00%');
    expect(formatPercent(-0.0125, { digits: 1 })).toBe('\u22121.3%');
  });

  it('formats prices and quantities', () => {
    expect(formatPrice(1182.4)).toBe('1,182.40');
    expect(formatQuantity(-1200)).toBe('\u22121,200');
  });

  it('rounds to cents', () => {
    expect(roundToCents(1.005)).toBe(1.01);
  });
});
