import type { OrderDraft } from '@kestrel/contracts/orders';
import type { PortfolioSummary } from '@kestrel/contracts/portfolio';
import type { RiskLimit } from '@kestrel/contracts/risk';
import { describe, expect, it } from 'vitest';
import { checkOrder, measureUsage, type DeskRisk } from './index';

const limits: RiskLimit[] = [
  { id: 'order-value', label: 'Order value', maximum: 1000 },
  { id: 'position-value', label: 'Position value', maximum: 2000 },
  { id: 'gross-exposure', label: 'Gross exposure', maximum: 3000 },
  { id: 'daily-loss', label: 'Daily loss', maximum: 500 },
];

function portfolio(marketValue: number, dayPnl = 0): PortfolioSummary {
  const position = {
    book: 'manual',
    symbol: 'ORCA',
    quantity: marketValue / 10,
    averagePrice: 10,
    realisedPnl: 0,
    fees: 0,
    lastPrice: 10,
    marketValue,
    unrealisedPnl: 0,
  };
  return {
    positions: [position],
    dayPnl,
    realisedPnl: 0,
    unrealisedPnl: 0,
    fees: 0,
    grossExposure: Math.abs(marketValue),
    pnlByBook: {},
  };
}

const desk = (overrides: Partial<DeskRisk> = {}): DeskRisk => ({
  killSwitch: { engaged: false },
  limits,
  portfolio: portfolio(0),
  ...overrides,
});
const order = (side: OrderDraft['side'], quantity: number): OrderDraft => ({
  symbol: 'ORCA',
  side,
  type: 'market',
  quantity,
});
const rules = (...input: Parameters<typeof checkOrder>) => checkOrder(...input).violations.map(({ rule }) => rule);

describe('checkOrder', () => {
  it('allows an order that uses a limit exactly', () => {
    expect(checkOrder(order('buy', 100), 10, desk())).toEqual({ allowed: true, violations: [] });
  });

  it('refuses everything while the kill switch is on', () => {
    expect(rules(order('sell', 1), 10, desk({ killSwitch: { engaged: true } }))).toEqual(['kill-switch']);
  });

  it('reports every broken limit', () => {
    expect(rules(order('buy', 250), 10, desk({ portfolio: portfolio(1000) }))).toEqual([
      'order-value',
      'position-value',
      'gross-exposure',
    ]);
  });

  it('lets a losing desk reduce but not grow', () => {
    const losing = desk({ portfolio: portfolio(1500, -600) });
    expect(rules(order('sell', 50), 10, losing)).toEqual([]);
    expect(rules(order('buy', 10), 10, losing)).toEqual(['daily-loss']);
  });
});

describe('measureUsage', () => {
  it('grades each limit', () => {
    const usage = measureUsage(limits, portfolio(-1700, -600), 200);
    expect(usage.map(({ limit, used, level }) => [limit.id, used, level])).toEqual([
      ['order-value', 200, 'ok'],
      ['position-value', 1700, 'warning'],
      ['gross-exposure', 1700, 'ok'],
      ['daily-loss', 600, 'breached'],
    ]);
  });

  it('reports utilisation in percent', () => {
    const usage = measureUsage(limits, portfolio(-1700, -600), 200);
    expect(usage.map(({ utilisation }) => Math.round(utilisation))).toEqual([20, 85, 57, 120]);
  });

  it('counts a profit as no loss', () => {
    expect(measureUsage(limits, portfolio(0, 900), 0).at(-1)?.used).toBe(0);
  });
});
