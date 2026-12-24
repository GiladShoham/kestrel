import { createUsersStore } from '@kestrel/data/users-store';
import { serviceUrl, startService } from '@kestrel/lib/service-host';
import { createGateway } from './index';

const gateway = createGateway({
  users: createUsersStore(),
  upstreams: {
    'market-data': serviceUrl('market-data'),
    strategies: serviceUrl('strategies'),
    orders: serviceUrl('orders'),
    risk: serviceUrl('risk'),
    portfolio: serviceUrl('portfolio'),
    notifications: serviceUrl('notifications'),
  },
});

startService('gateway', gateway);
