import { createServiceToken } from '@kestrel/access/session';
import { createPortfolioClient } from '@kestrel/clients/portfolio';
import type { DomainEvents } from '@kestrel/contracts/events';
import { createAuditLog } from '@kestrel/data/audit-log';
import { createEventBus } from '@kestrel/lib/event-bus';
import { runEvery, serviceUrl, startService } from '@kestrel/lib/service-host';
import { createRiskService } from './index';

const token = createServiceToken('risk');

const service = createRiskService({
  audit: createAuditLog(),
  portfolio: createPortfolioClient({ baseUrl: serviceUrl('portfolio'), token }),
  bus: createEventBus<DomainEvents>({
    peers: [serviceUrl('orders'), serviceUrl('strategies'), serviceUrl('notifications')],
    token,
  }),
});

startService('risk', service.app);
runEvery(3000, service.watchLimits);
