import { expect, it } from 'vitest';
import { doCalc, formatFee, formatUsd, handleData, process, type OrderData } from './index';

const order: OrderData = {
  symbol: 'ORCA',
  side: 'buy',
  quantity: 1200,
  averagePrice: 180.5,
  placedAt: new Date(2026, 2, 4, 14, 32).toISOString(),
};

it('processes orders', () => {
  const orders = [order, { ...order, symbol: 'VELA' }, order, order, order];
  expect(process(orders, 'ORCA')).toHaveLength(3);
  expect(process(orders, 'ORCA', 1)).toEqual([order]);
});

it('does the calculation', () => {
  expect(doCalc('buy', 1000, 1)).toEqual({ total: 1001, rate: 0.001 });
  expect(doCalc('sell', 1000, 1).total).toBe(999);
  expect(doCalc('buy', 0, 0).rate).toBe(0);
});

it('handles data', () => {
  expect(handleData(order)).toBe('Buy 1,200 at 180.50');
  expect(handleData(order, true)).toBe('14:32  Buy 1,200 at 180.50');
  expect(handleData({ ...order, averagePrice: undefined })).toBe('Buy 1,200');
});

it('formats dollars and fees', () => {
  expect(formatUsd(13863.5)).toBe('$13,863.50');
  expect(formatUsd(-2)).toBe('-$2.00');
  expect(formatFee(0.53, 0.0000382)).toBe('$0.53 (0.004%)');
});
