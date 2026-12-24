import { createServiceToken } from '@kestrel/access/session';
import { createMarketDataClient } from '@kestrel/clients/market-data';
import { createRiskClient } from '@kestrel/clients/risk';
import type { DomainEvents } from '@kestrel/contracts/events';
import { createOrdersStore, seedOrders } from '@kestrel/data/orders-store';
import { createEventBus } from '@kestrel/lib/event-bus';
import { runEvery, serviceUrl, startService } from '@kestrel/lib/service-host';
import { createOrdersService } from './index';

const token = createServiceToken('orders');

const service = createOrdersService({
  store: createOrdersStore(seedOrders(new Date())),
  marketData: createMarketDataClient({ baseUrl: serviceUrl('market-data'), token }),
  risk: createRiskClient({ baseUrl: serviceUrl('risk'), token }),
  bus: createEventBus<DomainEvents>({ peers: [serviceUrl('portfolio'), serviceUrl('notifications')], token }),
});

startService('orders', service.app);
runEvery(1000, service.matchWorkingOrders);
