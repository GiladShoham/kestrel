import type { PricePoint } from '@kestrel/contracts/market-data';
import { expect, it } from 'vitest';
import { runBacktest } from './index';
import { maxDrawdown } from './performance';

const history = (prices: number[]): PricePoint[] =>
  prices.map((price, day) => ({ at: new Date(Date.UTC(2026, 0, day + 1)).toISOString(), price }));
const request = { kind: 'momentum', symbol: 'ORCA', lookback: 8, tradeSize: 100 } as const;

it('makes money following a steady rise, minus fees', () => {
  const report = runBacktest(request, history(Array.from({ length: 30 }, (_, i) => 100 + i)));
  // Buys at 108 on the ninth day and still holds at 129.
  expect(report.tradeCount).toBe(1);
  expect(report.profit).toBeCloseTo(100 * (129 - 108) - 0.35);
  expect(report.totalReturn).toBeCloseTo(report.profit / 10_000);
  expect(report.equity).toHaveLength(30);
  expect(report.sharpe).toBeGreaterThan(0);
});

it('counts losing round trips', () => {
  const prices = [...Array.from({ length: 12 }, (_, i) => 100 + i), ...Array.from({ length: 12 }, (_, i) => 105 - 3 * i)];
  const report = runBacktest(request, history(prices));
  expect(report.tradeCount).toBe(2);
  expect(report.winRate).toBe(0);
  expect(report.maxDrawdown).toBeGreaterThan(0);
});

it('stays out of a flat market', () => {
  const report = runBacktest(request, history(Array.from({ length: 30 }, () => 100)));
  expect(report).toMatchObject({ tradeCount: 0, profit: 0, sharpe: 0, winRate: 0, maxDrawdown: 0 });
});

it('measures drawdown from the highest peak', () => {
  expect(maxDrawdown([0, 50, 20, 80, 10])).toBe(70);
});
