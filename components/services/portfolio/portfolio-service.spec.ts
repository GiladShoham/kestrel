import type { DomainEvents } from '@kestrel/contracts/events';
import type { Quote } from '@kestrel/contracts/market-data';
import type { Fill, Order } from '@kestrel/contracts/orders';
import type { PnlPoint, PortfolioSummary } from '@kestrel/contracts/portfolio';
import { createPositionsStore } from '@kestrel/data/positions-store';
import { createEventBus } from '@kestrel/lib/event-bus';
import { expect, it } from 'vitest';
import { createPortfolioService } from './index';

const at = (minute: number) => new Date(Date.UTC(2026, 2, 4, 10, minute)).toISOString();

const fill = (id: string, minute: number, overrides: Partial<Fill> = {}): Fill => ({
  id,
  orderId: id,
  symbol: 'ORCA',
  side: 'buy',
  quantity: 10,
  price: 100,
  fee: 1,
  at: at(minute),
  ...overrides,
});

function setUp(fills: Fill[]) {
  const bus = createEventBus<DomainEvents>();
  const service = createPortfolioService({
    store: createPositionsStore(),
    bus,
    marketData: {
      getQuotes: async () => [{ symbol: 'ORCA', last: 105 } as Quote],
      getHistory: async () => [100, 101, 102, 103].map((price, minute) => ({ at: at(minute), price })),
    },
    orders: { list: async () => [{ fills } as Order] },
  });
  const read = async <Result>(path: string) => (await (await service.app.request(path)).json()) as Result;
  return { ...service, bus, read };
}

it('replays the fills of the session into positions and a P&L curve', async () => {
  const { loadSession, read } = setUp([fill('a', 1)]);
  await loadSession();
  expect((await read<PnlPoint[]>('/pnl')).map(({ pnl }) => pnl)).toEqual([0, 9, 19, 29]);
  expect(await read<PortfolioSummary>('/summary')).toMatchObject({ dayPnl: 49, grossExposure: 1050 });
});

it('follows new fills, keeps books apart and counts a repeated fill once', async () => {
  const { bus, loadSession, read } = setUp([fill('a', 1)]);
  const order = {} as Order;
  await bus.publish('order.filled', { order, fill: fill('a', 1) });
  await loadSession();
  await bus.publish('order.filled', { order, fill: fill('b', 5, { strategyId: 'orca-trend', side: 'sell' }) });
  const { positions, grossExposure } = await read<PortfolioSummary>('/summary');
  expect(positions.map(({ book, quantity }) => [book, quantity])).toEqual([
    ['manual', 10],
    ['orca-trend', -10],
  ]);
  expect(grossExposure).toBe(0);
});

it('adds the current P&L to the curve', async () => {
  const { loadSession, recordPnl, read } = setUp([fill('a', 1)]);
  await loadSession();
  await recordPnl();
  expect((await read<PnlPoint[]>('/pnl')).at(-1)?.pnl).toBe(49);
});
