import { expect, it } from 'vitest';
import { estimateFee, type FeeInput } from './index';

const trade: FeeInput = { side: 'buy', quantity: 1000, notional: 50_000, venue: 'exchange' };

it('charges per share', () => {
  expect(estimateFee(trade)).toBe(3.5);
});

it('applies the minimum, but never more than 1% of the trade', () => {
  expect(estimateFee({ ...trade, quantity: 10, notional: 500 })).toBe(0.35);
  expect(estimateFee({ ...trade, quantity: 1, notional: 5 })).toBe(0.05);
});

it('adds the exchange fee to sells', () => {
  expect(estimateFee({ ...trade, side: 'sell' })).toBe(4.89);
});

it('charges less in the dark pool, and the same for both sides', () => {
  expect(estimateFee({ ...trade, venue: 'dark-pool' })).toBe(1);
  expect(estimateFee({ ...trade, venue: 'dark-pool', side: 'sell' })).toBe(1);
  expect(estimateFee({ ...trade, venue: 'dark-pool', quantity: 100, notional: 5000 })).toBe(0.35);
});
