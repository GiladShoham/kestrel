import type { DomainEvents } from '@kestrel/contracts/events';
import type { OrdersStore } from '@kestrel/data/orders-store';
import type { EventBus } from '@kestrel/lib/event-bus';
import { Hono } from 'hono';

export interface BulkOrdersDependencies {
  store: OrdersStore;
  bus: EventBus<DomainEvents>;
}

/** Creates the endpoints that change many orders in one request. */
export function createBulkOrders({ store, bus }: BulkOrdersDependencies): Hono {
  const app = new Hono();

  app.post('/cancel-all', async (c) => {
    const { symbol } = await c.req.json<{ symbol?: string }>();
    const cancelled = store
      .listWorking()
      .filter((order) => symbol === undefined || order.symbol === symbol)
      .map((order) => store.save({ ...order, status: 'cancelled' }));
    cancelled.forEach((order) => void bus.publish('order.cancelled', order));
    return c.json(cancelled);
  });

  return app;
}
