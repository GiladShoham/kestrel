import type { DomainEvents } from '@kestrel/contracts/events';
import type { Order, OrderStatus } from '@kestrel/contracts/orders';
import { createOrdersStore } from '@kestrel/data/orders-store';
import { createEventBus } from '@kestrel/lib/event-bus';
import { expect, it, vi } from 'vitest';
import { createBulkOrders } from './index';

const order = (id: string, symbol: string, status: OrderStatus): Order => ({
  id,
  symbol,
  status,
  side: 'buy',
  type: 'limit',
  limitPrice: 10,
  quantity: 100,
  filledQuantity: 0,
  fills: [],
  placedBy: 'maya',
  placedAt: `2026-03-04T10:00:0${id}Z`,
});

function setUp() {
  const store = createOrdersStore([
    order('1', 'ORCA', 'open'),
    order('2', 'VELA', 'partially-filled'),
    order('3', 'ORCA', 'filled'),
  ]);
  const bus = createEventBus<DomainEvents>();
  const onCancelled = vi.fn();
  bus.subscribe('order.cancelled', onCancelled);
  const app = createBulkOrders({ store, bus });
  const cancelAll = (body: unknown) => app.request('/cancel-all', { method: 'POST', body: JSON.stringify(body) });
  return { store, onCancelled, cancelAll };
}

it('cancels every working order and announces each one', async () => {
  const { store, onCancelled, cancelAll } = setUp();
  expect(await (await cancelAll({})).json()).toHaveLength(2);
  expect(store.listWorking()).toEqual([]);
  expect(store.get('3')?.status).toBe('filled');
  expect(onCancelled).toHaveBeenCalledTimes(2);
});

it('can be limited to one instrument', async () => {
  const { store, cancelAll } = setUp();
  await cancelAll({ symbol: 'VELA' });
  expect(store.listWorking().map(({ symbol }) => symbol)).toEqual(['ORCA']);
});
