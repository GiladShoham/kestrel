import { assertCan } from '@kestrel/access/permissions';
import { requireUser } from '@kestrel/access/session';
import type { MarketDataClient } from '@kestrel/clients/market-data';
import type { OrdersClient } from '@kestrel/clients/orders';
import type { DomainEvents } from '@kestrel/contracts/events';
import type { Fill } from '@kestrel/contracts/orders';
import type { PnlPoint, PortfolioSummary } from '@kestrel/contracts/portfolio';
import type { PositionsStore } from '@kestrel/data/positions-store';
import { applyFill, emptyPosition, markPosition, summarisePositions } from '@kestrel/engine/pnl';
import type { EventBus } from '@kestrel/lib/event-bus';
import { createServiceApp } from '@kestrel/lib/service-host';
import type { Hono } from 'hono';

export interface PortfolioServiceDependencies {
  store: PositionsStore;
  marketData: Pick<MarketDataClient, 'getQuotes' | 'getHistory'>;
  orders: Pick<OrdersClient, 'list'>;
  bus: EventBus<DomainEvents>;
}

export interface PortfolioService {
  app: Hono;
  /** Rebuilds positions and the P&L history from today's fills. Does nothing after the first success. */
  loadSession(): Promise<void>;
  /** Adds the current P&L to the history. */
  recordPnl(): Promise<void>;
}

const maximumPoints = 2000;

/** Creates the service that turns fills into positions and values them. */
export function createPortfolioService({ store, marketData, orders, bus }: PortfolioServiceDependencies): PortfolioService {
  const app = createServiceApp('portfolio');
  const history: PnlPoint[] = [];
  const knownFills = new Set<string>();
  const earlyFills: Fill[] = [];
  let isLoaded = false;

  function book(fill: Fill) {
    if (knownFills.has(fill.id)) return;
    knownFills.add(fill.id);
    const name = fill.strategyId ?? 'manual';
    store.save(applyFill(store.get(name, fill.symbol) ?? emptyPosition(name, fill.symbol), fill));
  }

  function valueAt(prices: Map<string, number>): PortfolioSummary {
    return summarisePositions(
      store.list().map((position) => markPosition(position, prices.get(position.symbol) ?? position.averagePrice)),
    );
  }

  async function summarise(): Promise<PortfolioSummary> {
    const quotes = await marketData.getQuotes();
    return valueAt(new Map(quotes.map(({ symbol, last }) => [symbol, last])));
  }

  app.get('/summary', async (c) => c.json(await summarise()));

  app.get('/pnl', (c) => c.json(history));

  app.post('/events', async (c) => {
    assertCan(requireUser(c.req.header('authorization')), 'events:deliver');
    bus.receive(await c.req.json());
    return c.body(null, 204);
  });

  bus.subscribe('order.filled', ({ fill }) => {
    if (isLoaded) book(fill);
    else earlyFills.push(fill);
  });

  return {
    app,

    async loadSession() {
      if (isLoaded) return;
      const symbols = (await marketData.getQuotes()).map(({ symbol }) => symbol);
      const series = await Promise.all(
        symbols.map(async (symbol) => ({ symbol, points: await marketData.getHistory(symbol, 'minute') })),
      );
      const fills = (await orders.list()).flatMap((order) => order.fills).sort((a, b) => a.at.localeCompare(b.at));

      const minutes = series[0]?.points.map(({ at }) => at) ?? [];
      let next = 0;
      minutes.forEach((at, minute) => {
        for (let fill = fills[next]; fill && fill.at <= at; fill = fills[next]) {
          book(fill);
          next += 1;
        }
        const prices = series.map(({ symbol, points }) => [symbol, points[minute]?.price ?? 0] as const);
        history.push({ at, pnl: valueAt(new Map(prices)).dayPnl });
      });

      [...fills.slice(next), ...earlyFills].forEach(book);
      isLoaded = true;
    },

    async recordPnl() {
      if (!isLoaded) return;
      history.push({ at: new Date().toISOString(), pnl: (await summarise()).dayPnl });
      if (history.length > maximumPoints) history.shift();
    },
  };
}
