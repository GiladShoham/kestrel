import { createServiceToken } from '@kestrel/access/session';
import { createMarketDataClient } from '@kestrel/clients/market-data';
import { createOrdersClient } from '@kestrel/clients/orders';
import { createPortfolioClient } from '@kestrel/clients/portfolio';
import { createRiskClient } from '@kestrel/clients/risk';
import type { DomainEvents } from '@kestrel/contracts/events';
import { createStrategiesStore, seedStrategies } from '@kestrel/data/strategies-store';
import { createEventBus } from '@kestrel/lib/event-bus';
import { runEvery, serviceUrl, startService } from '@kestrel/lib/service-host';
import { createStrategiesService } from './index';

const token = createServiceToken('strategies');

const service = createStrategiesService({
  store: createStrategiesStore(seedStrategies()),
  marketData: createMarketDataClient({ baseUrl: serviceUrl('market-data'), token }),
  orders: createOrdersClient({ baseUrl: serviceUrl('orders'), token }),
  portfolio: createPortfolioClient({ baseUrl: serviceUrl('portfolio'), token }),
  risk: createRiskClient({ baseUrl: serviceUrl('risk'), token }),
  bus: createEventBus<DomainEvents>({ peers: [serviceUrl('notifications')], token }),
});

startService('strategies', service.app);
// The first round waits, so the portfolio has time to load the positions strategies already hold.
setTimeout(() => runEvery(10_000, service.tradeSignals), 10_000);
