import type { ActivityEntry, DomainEvents } from '@kestrel/contracts/events';
import type { Order } from '@kestrel/contracts/orders';
import { createEventBus } from '@kestrel/lib/event-bus';
import { expect, it } from 'vitest';
import { createNotificationsService } from './index';

const order: Order = {
  id: 'ord-1',
  symbol: 'ORCA',
  side: 'buy',
  type: 'limit',
  limitPrice: 180,
  quantity: 1200,
  status: 'open',
  filledQuantity: 0,
  fills: [],
  placedBy: 'maya',
  placedAt: '2026-03-04T10:00:00Z',
};

function setUp() {
  const bus = createEventBus<DomainEvents>();
  const app = createNotificationsService(bus);
  return { app, bus, read: async () => (await (await app.request('/')).json()) as ActivityEntry[] };
}

it('describes events, newest first', async () => {
  const { bus, read } = setUp();
  await bus.publish('order.placed', order);
  await bus.publish('risk.kill-switch-changed', { engaged: true, reason: 'Feed is stale', changedBy: 'Maya' });
  expect(await read()).toMatchObject([
    { severity: 'critical', title: 'Trading stopped', detail: 'Maya: Feed is stale' },
    { severity: 'info', title: 'Order placed: ORCA', detail: 'Buy 1,200 ORCA at 180.00' },
  ]);
});

it('keeps the last 100 entries', async () => {
  const { bus, read } = setUp();
  for (let i = 0; i < 105; i += 1) await bus.publish('order.placed', order);
  expect(await read()).toHaveLength(100);
});

it('accepts events only from services', async () => {
  const { app } = setUp();
  expect((await app.request('/events', { method: 'POST', body: '{}' })).status).toBe(401);
});
