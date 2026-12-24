import type { Quote } from '@kestrel/contracts/market-data';
import { expect, it } from 'vitest';
import { matchOrder } from './index';

const quote: Quote = {
  symbol: 'ORCA',
  name: 'Orca Robotics',
  bid: 99,
  ask: 101,
  bidSize: 300,
  askSize: 200,
  last: 100,
  previousClose: 98,
  change: 0.02,
  volume: 1000,
  at: '2026-03-04T10:00:00Z',
};
const base = { type: 'market', quantity: 100, filledQuantity: 0 } as const;

it('buys at the ask and sells at the bid', () => {
  expect(matchOrder({ ...base, side: 'buy' }, quote)).toEqual({ quantity: 100, price: 101 });
  expect(matchOrder({ ...base, side: 'sell' }, quote)).toEqual({ quantity: 100, price: 99 });
});

it('fills no more than the quote shows, and only what is left', () => {
  expect(matchOrder({ ...base, side: 'buy', quantity: 500 }, quote)?.quantity).toBe(200);
  expect(matchOrder({ ...base, side: 'buy', quantity: 500, filledQuantity: 450 }, quote)?.quantity).toBe(50);
});

it('respects limit prices on both sides', () => {
  const limit = { ...base, type: 'limit' } as const;
  expect(matchOrder({ ...limit, side: 'buy', limitPrice: 100.5 }, quote)).toBeNull();
  expect(matchOrder({ ...limit, side: 'buy', limitPrice: 101 }, quote)).not.toBeNull();
  expect(matchOrder({ ...limit, side: 'sell', limitPrice: 99.5 }, quote)).toBeNull();
  expect(matchOrder({ ...limit, side: 'sell' }, quote)).toBeNull();
});
