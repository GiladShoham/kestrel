import { describe, expect, it } from 'vitest';
import { orderForSignal, readSignal } from './index';

const steps = (count: number, price: (index: number) => number) => Array.from({ length: count }, (_, i) => price(i));

describe('readSignal', () => {
  it('holds until there are enough prices', () => {
    expect(readSignal({ kind: 'breakout', lookback: 10 }, [1, 2, 3])).toBe('hold');
  });

  it('follows the trend', () => {
    const settings = { kind: 'momentum', lookback: 20 } as const;
    expect(readSignal(settings, steps(40, (i) => 100 + i))).toBe('long');
    expect(readSignal(settings, steps(40, (i) => 100 - i))).toBe('short');
    expect(readSignal(settings, steps(40, () => 100))).toBe('hold');
  });

  it('fades stretched moves and leaves once they settle', () => {
    const settings = { kind: 'mean-reversion', lookback: 20 } as const;
    const calm = steps(30, (i) => 100 + (i % 2));
    expect(readSignal(settings, [...calm, 110])).toBe('short');
    expect(readSignal(settings, [...calm, 90])).toBe('long');
    expect(readSignal(settings, [...calm, 100.5])).toBe('flat');
  });

  it('joins a move out of the range', () => {
    const settings = { kind: 'breakout', lookback: 10 } as const;
    const range = steps(20, (i) => 100 + (i % 3));
    expect(readSignal(settings, [...range, 103])).toBe('long');
    expect(readSignal(settings, [...range, 99])).toBe('short');
    expect(readSignal(settings, [...range, 101])).toBe('hold');
  });
});

describe('orderForSignal', () => {
  const strategy = { id: 's', symbol: 'ORCA', tradeSize: 100 };

  it('trades the difference to the target', () => {
    expect(orderForSignal(strategy, 'long', -100)).toMatchObject({ side: 'buy', quantity: 200, strategyId: 's' });
    expect(orderForSignal(strategy, 'flat', 40)).toMatchObject({ side: 'sell', quantity: 40 });
  });

  it('does nothing when already there or holding', () => {
    expect(orderForSignal(strategy, 'long', 100)).toBeNull();
    expect(orderForSignal(strategy, 'hold', 0)).toBeNull();
  });
});
