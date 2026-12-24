import { expect, it } from 'vitest';
import { estimateFee } from './index';

it('charges per share', () => {
  expect(estimateFee({ side: 'buy', quantity: 1000, price: 50 })).toBe(3.5);
});

it('applies the minimum, but never more than 1% of the trade', () => {
  expect(estimateFee({ side: 'buy', quantity: 10, price: 50 })).toBe(0.35);
  expect(estimateFee({ side: 'buy', quantity: 1, price: 5 })).toBe(0.05);
});

it('adds the exchange fee to sells', () => {
  expect(estimateFee({ side: 'sell', quantity: 1000, price: 50 })).toBe(4.89);
});
