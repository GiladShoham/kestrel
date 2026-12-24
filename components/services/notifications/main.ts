import type { DomainEvents } from '@kestrel/contracts/events';
import { createEventBus } from '@kestrel/lib/event-bus';
import { startService } from '@kestrel/lib/service-host';
import { createNotificationsService } from './index';

startService('notifications', createNotificationsService(createEventBus<DomainEvents>()));
