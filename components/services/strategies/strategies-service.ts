import { assertCan } from '@kestrel/access/permissions';
import { requireUser } from '@kestrel/access/session';
import type { MarketDataClient } from '@kestrel/clients/market-data';
import type { OrdersClient } from '@kestrel/clients/orders';
import type { PortfolioClient } from '@kestrel/clients/portfolio';
import type { RiskClient } from '@kestrel/clients/risk';
import type { DomainEvents } from '@kestrel/contracts/events';
import { isWorking } from '@kestrel/contracts/orders';
import type { Strategy, StrategyStatus } from '@kestrel/contracts/strategies';
import type { StrategiesStore } from '@kestrel/data/strategies-store';
import { runBacktest } from '@kestrel/engine/backtester';
import { orderForSignal, readSignal } from '@kestrel/engine/strategy-runner';
import { createFromTemplate, findTemplate, listTemplates } from '@kestrel/engine/strategy-templates';
import type { EventBus } from '@kestrel/lib/event-bus';
import { createServiceApp } from '@kestrel/lib/service-host';
import type { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { isNearExposureLimit, keepReducingPart } from './hold-back';
import { parseBacktestRequest } from './parse-backtest-request';
import { parseCloneRequest } from './parse-clone-request';

export interface StrategiesServiceDependencies {
  store: StrategiesStore;
  marketData: Pick<MarketDataClient, 'getHistory'>;
  orders: Pick<OrdersClient, 'list' | 'place'>;
  portfolio: Pick<PortfolioClient, 'getSummary'>;
  risk: Pick<RiskClient, 'getStatus'>;
  bus: EventBus<DomainEvents>;
}

export interface StrategiesService {
  app: Hono;
  /**
   * Reads the signal of every running strategy and sends the orders that follow.
   * Near the gross exposure limit it only sends what closes a position.
   */
  tradeSignals(): Promise<void>;
}

/** Creates the service that runs, pauses and backtests strategies. */
export function createStrategiesService(dependencies: StrategiesServiceDependencies): StrategiesService {
  const { store, marketData, orders, portfolio, risk, bus } = dependencies;
  const app = createServiceApp('strategies');

  const running = () => store.list().filter(({ status }) => status === 'running');

  function find(id: string): Strategy {
    const strategy = store.get(id);
    if (!strategy) throw new HTTPException(404, { message: 'No such strategy' });
    return strategy;
  }

  function setStatus(current: Strategy, status: StrategyStatus, changedBy: string): Strategy {
    if (current.status === status) return current;
    const strategy = store.save({ ...current, status });
    void bus.publish('strategy.status-changed', { strategy, changedBy });
    return strategy;
  }

  app.get('/', (c) => c.json(store.list()));

  app.get('/templates', (c) => c.json(listTemplates()));

  app.post('/templates/:id/clone', async (c) => {
    const user = requireUser(c.req.header('authorization'));
    assertCan(user, 'strategy:create');
    const template = findTemplate(c.req.param('id'));
    if (!template) throw new HTTPException(404, { message: 'No such template' });
    const request = parseCloneRequest(await c.req.json());
    const id = `${template.id}-${crypto.randomUUID().slice(0, 8)}`;
    const strategy = store.save(createFromTemplate(template, request, id));
    void bus.publish('strategy.created', { strategy, createdBy: user.name });
    return c.json(strategy, 201);
  });

  app.post('/:id/run', async (c) => {
    const user = requireUser(c.req.header('authorization'));
    assertCan(user, 'strategy:control');
    const strategy = find(c.req.param('id'));
    const { killSwitch } = await risk.getStatus();
    if (killSwitch.engaged) throw new HTTPException(409, { message: 'The kill switch is on' });
    return c.json(setStatus(strategy, 'running', user.name));
  });

  app.post('/:id/pause', (c) => {
    const user = requireUser(c.req.header('authorization'));
    assertCan(user, 'strategy:control');
    return c.json(setStatus(find(c.req.param('id')), 'paused', user.name));
  });

  app.post('/backtests', async (c) => {
    assertCan(requireUser(c.req.header('authorization')), 'backtest:run');
    const request = parseBacktestRequest(await c.req.json());
    return c.json(runBacktest(request, await marketData.getHistory(request.symbol, 'day')));
  });

  app.post('/events', async (c) => {
    assertCan(requireUser(c.req.header('authorization')), 'events:deliver');
    bus.receive(await c.req.json());
    return c.body(null, 204);
  });

  bus.subscribe('risk.kill-switch-changed', ({ engaged }) => {
    if (engaged) running().forEach((strategy) => setStatus(strategy, 'paused', 'Kill switch'));
  });

  return {
    app,
    async tradeSignals() {
      const [allOrders, summary, { usage }] = await Promise.all([
        orders.list(),
        portfolio.getSummary(),
        risk.getStatus(),
      ]);
      const holdsBack = isNearExposureLimit(usage);
      const busy = new Set(allOrders.filter(isWorking).map(({ strategyId }) => strategyId));

      for (const { id } of running()) {
        // An order that is still filling would make the held quantity out of date.
        if (busy.has(id)) continue;
        const strategy = find(id);
        const prices = (await marketData.getHistory(strategy.symbol, 'minute')).map(({ price }) => price);
        const position = summary.positions.find(({ book, symbol }) => book === id && symbol === strategy.symbol);
        const held = position?.quantity ?? 0;
        const wanted = orderForSignal(strategy, readSignal(strategy, prices), held);
        const draft = wanted && holdsBack ? keepReducingPart(wanted, held) : wanted;
        // The strategy may have been paused while the prices were on their way.
        if (draft && store.get(id)?.status === 'running') await orders.place(draft);
      }
    },
  };
}
