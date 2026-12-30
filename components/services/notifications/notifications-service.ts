import { assertCan } from '@kestrel/access/permissions';
import { requireUser } from '@kestrel/access/session';
import type { ActivityEntry, DomainEvents } from '@kestrel/contracts/events';
import type { EventBus } from '@kestrel/lib/event-bus';
import { createServiceApp } from '@kestrel/lib/service-host';
import type { Hono } from 'hono';
import { descriptions, type Description } from './descriptions';

const maximumEntries = 100;

/** Creates the service that turns domain events into a readable activity feed. */
export function createNotificationsService(bus: EventBus<DomainEvents>): Hono {
  const app = createServiceApp('notifications');
  const entries: ActivityEntry[] = [];

  function follow<Topic extends keyof DomainEvents>(topic: Topic, describe: Description<Topic>) {
    bus.subscribe(topic, (payload) => {
      entries.unshift({ id: crypto.randomUUID(), at: new Date().toISOString(), ...describe(payload) });
      entries.splice(maximumEntries);
    });
  }

  follow('order.placed', descriptions['order.placed']);
  follow('order.filled', descriptions['order.filled']);
  follow('order.cancelled', descriptions['order.cancelled']);
  follow('order.rejected', descriptions['order.rejected']);
  follow('strategy.created', descriptions['strategy.created']);
  follow('strategy.status-changed', descriptions['strategy.status-changed']);
  follow('risk.kill-switch-changed', descriptions['risk.kill-switch-changed']);
  follow('risk.limit-breached', descriptions['risk.limit-breached']);

  app.get('/', (c) => c.json(entries));

  app.post('/events', async (c) => {
    assertCan(requireUser(c.req.header('authorization')), 'events:deliver');
    bus.receive(await c.req.json());
    return c.body(null, 204);
  });

  return app;
}
