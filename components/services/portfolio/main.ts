import { createServiceToken } from '@kestrel/access/session';
import { createMarketDataClient } from '@kestrel/clients/market-data';
import { createOrdersClient } from '@kestrel/clients/orders';
import type { DomainEvents } from '@kestrel/contracts/events';
import { createPositionsStore } from '@kestrel/data/positions-store';
import { createEventBus } from '@kestrel/lib/event-bus';
import { runEvery, serviceUrl, startService } from '@kestrel/lib/service-host';
import { createPortfolioService } from './index';

const token = createServiceToken('portfolio');

const service = createPortfolioService({
  store: createPositionsStore(),
  marketData: createMarketDataClient({ baseUrl: serviceUrl('market-data'), token }),
  orders: createOrdersClient({ baseUrl: serviceUrl('orders'), token }),
  bus: createEventBus<DomainEvents>(),
});

startService('portfolio', service.app);
runEvery(1000, service.loadSession);
runEvery(5000, service.recordPnl);
