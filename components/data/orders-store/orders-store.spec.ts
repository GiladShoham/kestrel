import type { Order } from '@kestrel/contracts/orders';
import { expect, it } from 'vitest';
import { createOrdersStore, seedOrders } from './index';

const order = (id: string, placedAt: string, status: Order['status'] = 'open'): Order => ({
  id,
  symbol: 'ORCA',
  side: 'buy',
  type: 'market',
  quantity: 10,
  status,
  filledQuantity: 0,
  fills: [],
  placedBy: 'maya',
  placedAt,
});

it('lists the newest order first', () => {
  const store = createOrdersStore([order('1', '2026-03-04T10:00:00Z'), order('2', '2026-03-04T11:00:00Z')]);
  expect(store.list().map(({ id }) => id)).toEqual(['2', '1']);
});

it('lists only orders that can still trade as working', () => {
  const store = createOrdersStore([order('1', '1'), order('2', '2', 'partially-filled'), order('3', '3', 'filled')]);
  expect(store.listWorking().map(({ id }) => id)).toEqual(['1', '2']);
});

it('seeds orders whose fills add up', () => {
  const orders = seedOrders(new Date('2026-03-04T14:00:00Z'));
  expect(new Set(orders.map(({ id }) => id)).size).toBe(orders.length);
  for (const { fills, filledQuantity } of orders) {
    expect(fills.reduce((sum, fill) => sum + fill.quantity, 0)).toBe(filledQuantity);
  }
});
