import { createSessionToken } from '@kestrel/access/session';
import type { DomainEvents } from '@kestrel/contracts/events';
import type { Role } from '@kestrel/contracts/identity';
import type { Order, OrderDraft } from '@kestrel/contracts/orders';
import type { MarkedPosition, PortfolioSummary } from '@kestrel/contracts/portfolio';
import type { LimitUsage } from '@kestrel/contracts/risk';
import { createStrategiesStore, seedStrategies } from '@kestrel/data/strategies-store';
import { createEventBus } from '@kestrel/lib/event-bus';
import { expect, it, vi } from 'vitest';
import { createStrategiesService } from './index';

const exposure = (utilisation: number): LimitUsage => ({
  limit: { id: 'gross-exposure', label: 'Gross exposure', maximum: 1000 },
  used: utilisation * 1000,
  utilisation,
  level: 'warning',
});

function setUp({ engaged = false, held = 0, working = [] as Partial<Order>[], utilisation = 0.6 } = {}) {
  const store = createStrategiesStore(seedStrategies().filter(({ symbol }) => symbol === 'ORCA'));
  const bus = createEventBus<DomainEvents>();
  const place = vi.fn(async (draft: OrderDraft) => draft as Order);
  const position = { book: 'orca-trend', symbol: 'ORCA', quantity: held } as MarkedPosition;
  const service = createStrategiesService({
    store,
    bus,
    marketData: {
      getHistory: async () => Array.from({ length: 200 }, (_, i) => ({ at: new Date(i).toISOString(), price: 100 + i })),
    },
    orders: { list: async () => working as Order[], place },
    portfolio: { getSummary: async () => ({ positions: [position] }) as PortfolioSummary },
    risk: { getStatus: async () => ({ killSwitch: { engaged }, usage: [exposure(utilisation)] }) },
  });
  const post = (path: string, body: unknown = {}, role: Role = 'trader') =>
    service.app.request(path, {
      method: 'POST',
      headers: { authorization: `Bearer ${createSessionToken({ id: 'maya', name: 'Maya', role })}` },
      body: JSON.stringify(body),
    });
  return { ...service, store, bus, place, post };
}

it('pauses and runs a strategy with permission', async () => {
  const { post, store, bus } = setUp();
  const onChange = vi.fn();
  bus.subscribe('strategy.status-changed', onChange);
  expect((await post('/orca-trend/pause', {}, 'viewer')).status).toBe(403);
  expect((await post('/orca-trend/pause')).status).toBe(200);
  expect(store.get('orca-trend')?.status).toBe('paused');
  expect((await post('/orca-trend/run')).status).toBe(200);
  expect(onChange).toHaveBeenCalledTimes(2);
  expect((await post('/nope/pause')).status).toBe(404);
});

it('does not run anything while the kill switch is on', async () => {
  expect((await setUp({ engaged: true }).post('/orca-trend/run')).status).toBe(409);
});

it('pauses everything when the kill switch goes on', async () => {
  const { bus, store } = setUp();
  await bus.publish('risk.kill-switch-changed', { engaged: true });
  expect(store.get('orca-trend')?.status).toBe('paused');
});

it('orders what is missing to follow the signal', async () => {
  const { tradeSignals, place } = setUp({ held: 100 });
  await tradeSignals();
  expect(place).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ side: 'buy', quantity: 200, strategyId: 'orca-trend' }),
  );
});

it('sends nothing when paused, in position or still filling', async () => {
  const paused = setUp();
  await paused.post('/orca-trend/pause');
  const inPosition = setUp({ held: 300 });
  const filling = setUp({ working: [{ strategyId: 'orca-trend', status: 'partially-filled' }] });
  for (const { tradeSignals, place } of [paused, inPosition, filling]) {
    await tradeSignals();
    expect(place).not.toHaveBeenCalled();
  }
});

it('holds back orders that add exposure near the limit', async () => {
  const atCeiling = setUp({ utilisation: 0.9 });
  await atCeiling.tradeSignals();
  expect(atCeiling.place).toHaveBeenCalledOnce();

  for (const held of [0, 100]) {
    const { tradeSignals, place } = setUp({ utilisation: 0.91, held });
    await tradeSignals();
    expect(place).not.toHaveBeenCalled();
  }
});

it('still closes positions near the limit, without opening the other side', async () => {
  const { tradeSignals, place } = setUp({ utilisation: 0.95, held: -300 });
  await tradeSignals();
  expect(place).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ side: 'buy', quantity: 300 }));
});

it('clones a template into a paused strategy, with permission', async () => {
  const { app, post, store, bus } = setUp();
  const onCreated = vi.fn();
  bus.subscribe('strategy.created', onCreated);
  expect(await (await app.request('/templates')).json()).toHaveLength(6);
  const request = { name: 'My trend', symbol: 'ORCA', lookback: 40, tradeSize: 50 };

  expect((await post('/templates/steady-trend/clone', request, 'viewer')).status).toBe(403);
  expect((await post('/templates/nope/clone', request)).status).toBe(404);
  expect((await post('/templates/steady-trend/clone', { ...request, name: ' ' })).status).toBe(400);
  expect(store.list()).toHaveLength(1);

  const response = await post('/templates/steady-trend/clone', request);
  expect(response.status).toBe(201);
  expect(await response.json()).toMatchObject({ ...request, status: 'paused', templateId: 'steady-trend' });
  expect(store.list()).toHaveLength(2);
  expect(onCreated).toHaveBeenCalledWith(expect.objectContaining({ createdBy: 'Maya' }));
});

it('runs backtests and explains bad requests', async () => {
  const { post } = setUp();
  const request = { kind: 'momentum', symbol: 'ORCA', lookback: 20, tradeSize: 10 };
  const report = await (await post('/backtests', request, 'risk-manager')).json();
  expect(report).toMatchObject({ request, tradeCount: 1 });
  expect((await post('/backtests', request, 'viewer')).status).toBe(403);
  const bad = await post('/backtests', { ...request, lookback: 1 });
  expect(bad.status).toBe(400);
  expect(await bad.json()).toEqual({ error: 'Lookback must be 5 to 120 days' });
});
