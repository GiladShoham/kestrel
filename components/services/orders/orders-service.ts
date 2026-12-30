import { assertCan } from '@kestrel/access/permissions';
import { requireUser } from '@kestrel/access/session';
import type { MarketDataClient } from '@kestrel/clients/market-data';
import type { RiskClient } from '@kestrel/clients/risk';
import type { DomainEvents } from '@kestrel/contracts/events';
import type { Quote } from '@kestrel/contracts/market-data';
import { defaultVenue, isWorking, type Order, type OrderDraft, type OrderEstimate } from '@kestrel/contracts/orders';
import type { OrdersStore } from '@kestrel/data/orders-store';
import { estimateFee } from '@kestrel/engine/fees';
import type { EventBus } from '@kestrel/lib/event-bus';
import { createServiceApp } from '@kestrel/lib/service-host';
import { createBulkOrders } from '@kestrel/services/bulk-orders';
import type { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { fillOrder } from './fill-order';
import { parseOrderDraft } from './parse-order-draft';

export interface OrdersServiceDependencies {
  store: OrdersStore;
  marketData: Pick<MarketDataClient, 'getQuotes'>;
  risk: Pick<RiskClient, 'checkOrder'>;
  bus: EventBus<DomainEvents>;
}

export interface OrdersService {
  app: Hono;
  /** Tries to fill every working order at the current quotes. */
  matchWorkingOrders(): Promise<void>;
}

/** Creates the service that accepts, fills and cancels orders. */
export function createOrdersService({ store, marketData, risk, bus }: OrdersServiceDependencies): OrdersService {
  const app = createServiceApp('orders');

  function tryToFill(order: Order, quote: Quote): Order {
    const result = fillOrder(order, quote);
    if (!result) return order;
    store.save(result.order);
    void bus.publish('order.filled', result);
    return result.order;
  }

  function cancel(order: Order): Order {
    const cancelled = store.save({ ...order, status: 'cancelled' });
    void bus.publish('order.cancelled', cancelled);
    return cancelled;
  }

  async function quoteFor(symbol: string): Promise<Quote> {
    const quote = (await marketData.getQuotes()).find((candidate) => candidate.symbol === symbol);
    if (!quote) throw new HTTPException(400, { message: `${symbol} is not traded here` });
    return quote;
  }

  app.get('/', (c) => c.json(store.list()));

  app.get('/estimate', async (c) => {
    const draft = parseOrderDraft(c.req.query());
    const price = expectedPrice(draft, await quoteFor(draft.symbol));
    const notional = price * draft.quantity;
    const { side, quantity, venue = defaultVenue } = draft;
    const estimate: OrderEstimate = { price, notional, fee: estimateFee({ side, quantity, notional, venue }) };
    return c.json(estimate);
  });

  app.post('/', async (c) => {
    const user = requireUser(c.req.header('authorization'));
    assertCan(user, 'order:place');
    const draft = parseOrderDraft(await c.req.json());
    const quote = await quoteFor(draft.symbol);
    const check = await risk.checkOrder(draft, expectedPrice(draft, quote));

    const order: Order = {
      ...draft,
      id: `ord-${crypto.randomUUID().slice(0, 8)}`,
      status: check.allowed ? 'open' : 'rejected',
      filledQuantity: 0,
      fills: [],
      placedBy: user.id,
      placedAt: new Date().toISOString(),
      rejectReason: check.allowed ? undefined : check.violations.map(({ message }) => message).join('. '),
    };
    store.save(order);
    void bus.publish(check.allowed ? 'order.placed' : 'order.rejected', order);
    return c.json(check.allowed ? tryToFill(order, quote) : order, 201);
  });

  app.post('/:id/cancel', (c) => {
    assertCan(requireUser(c.req.header('authorization')), 'order:cancel');
    const order = store.get(c.req.param('id'));
    if (!order) throw new HTTPException(404, { message: 'No such order' });
    if (!isWorking(order)) throw new HTTPException(409, { message: `The order is already ${order.status}` });
    return c.json(cancel(order));
  });

  app.route('/bulk', createBulkOrders({ store, bus }));

  app.post('/events', async (c) => {
    assertCan(requireUser(c.req.header('authorization')), 'events:deliver');
    bus.receive(await c.req.json());
    return c.body(null, 204);
  });

  bus.subscribe('risk.kill-switch-changed', ({ engaged }) => {
    if (engaged) store.listWorking().forEach(cancel);
  });

  return {
    app,
    async matchWorkingOrders() {
      if (store.listWorking().length === 0) return;
      const quotes = new Map((await marketData.getQuotes()).map((quote) => [quote.symbol, quote]));
      // Read the orders again: one may have been cancelled while the quotes were on their way.
      for (const order of store.listWorking()) {
        const quote = quotes.get(order.symbol);
        if (quote) tryToFill(order, quote);
      }
    },
  };
}

function expectedPrice({ side, limitPrice }: OrderDraft, { ask, bid }: Quote): number {
  return limitPrice ?? (side === 'buy' ? ask : bid);
}
