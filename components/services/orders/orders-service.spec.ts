import { createServiceToken, createSessionToken } from '@kestrel/access/session';
import type { DomainEvents } from '@kestrel/contracts/events';
import type { Role } from '@kestrel/contracts/identity';
import type { Quote } from '@kestrel/contracts/market-data';
import type { Order } from '@kestrel/contracts/orders';
import type { RiskCheck } from '@kestrel/contracts/risk';
import { createOrdersStore } from '@kestrel/data/orders-store';
import { createEventBus } from '@kestrel/lib/event-bus';
import { expect, it, vi } from 'vitest';
import { createOrdersService } from './index';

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

function setUp(check: RiskCheck = { allowed: true, violations: [] }) {
  const store = createOrdersStore();
  const bus = createEventBus<DomainEvents>();
  const service = createOrdersService({
    store,
    bus,
    marketData: { getQuotes: async () => [quote] },
    risk: { checkOrder: async () => check },
  });
  const post = (path: string, body: unknown = {}, role: Role = 'trader') =>
    service.app.request(path, {
      method: 'POST',
      headers: { authorization: `Bearer ${createSessionToken({ id: 'maya', name: 'Maya', role })}` },
      body: JSON.stringify(body),
    });
  return { ...service, store, bus, post };
}

const draft = { symbol: 'ORCA', side: 'buy', type: 'market', quantity: 100 };
const workingDraft = { ...draft, type: 'limit', limitPrice: 100 };

it('fills a market order at once and tells the others', async () => {
  const { post, bus, store } = setUp();
  const onFilled = vi.fn();
  bus.subscribe('order.filled', onFilled);
  const response = await post('/', draft);
  expect(response.status).toBe(201);
  expect(await response.json()).toMatchObject({ status: 'filled', averagePrice: 101, placedBy: 'maya' });
  expect(onFilled).toHaveBeenCalledOnce();
  expect(store.list()).toHaveLength(1);
});

it('fills a large order in steps', async () => {
  const { post, matchWorkingOrders, store } = setUp();
  const order = (await (await post('/', { ...draft, quantity: 300 })).json()) as Order;
  expect(order).toMatchObject({ status: 'partially-filled', filledQuantity: 200 });
  await matchWorkingOrders();
  expect(store.get(order.id)).toMatchObject({ status: 'filled', filledQuantity: 300 });
  expect(store.get(order.id)?.fills).toHaveLength(2);
});

it('stores a refused order as rejected, with the reason', async () => {
  const { post } = setUp({ allowed: false, violations: [{ rule: 'order-value', message: 'Too large' }] });
  expect(await (await post('/', draft)).json()).toMatchObject({
    status: 'rejected',
    rejectReason: 'Too large',
    filledQuantity: 0,
  });
});

it('refuses viewers, strangers and bad drafts', async () => {
  const { app, post, store } = setUp();
  expect((await post('/', draft, 'viewer')).status).toBe(403);
  expect((await app.request('/', { method: 'POST', body: JSON.stringify(draft) })).status).toBe(401);
  expect((await post('/', { ...draft, quantity: 1.5 })).status).toBe(400);
  expect((await post('/', { ...draft, type: 'limit' })).status).toBe(400);
  expect((await post('/', { ...draft, symbol: 'NOPE' })).status).toBe(400);
  expect((await post('/', { ...draft, venue: 'moon' })).status).toBe(400);
  expect(store.list()).toEqual([]);
});

it('charges the fee of the venue', async () => {
  const { app, post } = setUp();
  const estimate = await app.request('/estimate?symbol=ORCA&side=sell&type=market&quantity=1000&venue=dark-pool');
  expect(await estimate.json()).toMatchObject({ fee: 1 });
  const order = await post('/', { ...draft, side: 'sell', quantity: 300, venue: 'dark-pool' });
  expect(await order.json()).toMatchObject({ venue: 'dark-pool', fills: [{ fee: 0.35 }] });
});

it('cancels a working order once', async () => {
  const { post } = setUp();
  const { id } = (await (await post('/', workingDraft)).json()) as Order;
  expect((await post(`/${id}/cancel`, {}, 'viewer')).status).toBe(403);
  expect(await (await post(`/${id}/cancel`)).json()).toMatchObject({ status: 'cancelled' });
  expect((await post(`/${id}/cancel`)).status).toBe(409);
  expect((await post('/unknown/cancel')).status).toBe(404);
});

it('cancels working orders when the kill switch event arrives', async () => {
  const { app, post, store } = setUp();
  await post('/', workingDraft);
  const deliver = (token: string) =>
    app.request('/events', {
      method: 'POST',
      headers: { authorization: `Bearer ${token}` },
      body: JSON.stringify({ topic: 'risk.kill-switch-changed', payload: { engaged: true } }),
    });
  expect((await deliver(createSessionToken({ id: 'maya', name: 'Maya', role: 'trader' }))).status).toBe(403);
  expect(store.listWorking()).toHaveLength(1);
  expect((await deliver(createServiceToken('risk'))).status).toBe(204);
  expect(store.listWorking()).toEqual([]);
});

it('estimates price and fee without placing anything', async () => {
  const { app, store } = setUp();
  const response = await app.request('/estimate?symbol=ORCA&side=sell&type=market&quantity=1000');
  expect(await response.json()).toEqual({ price: 99, notional: 99_000, fee: 6.25 });
  expect(store.list()).toEqual([]);
});
