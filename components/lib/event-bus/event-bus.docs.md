---
description: Typed publish and subscribe, inside a service and between services over HTTP.
owner: platform
labels: lib, events
---

# Event bus

Services tell each other what happened without importing each other. Each service creates one bus and lists the peers that should hear from it.

```ts
import { createEventBus } from '@kestrel/lib/event-bus';

const bus = createEventBus<DomainEvents>({ peers: ['http://127.0.0.1:4715'], token });

bus.subscribe('risk.kill-switch-changed', (state) => console.log(state.engaged));
await bus.publish('order.placed', order);
```

`publish` runs local subscribers first, then posts an `EventEnvelope` to `/events` on every peer. The receiving service passes the body to `receive`.

Delivery is at most once. A peer that is down misses the event, so consumers that need full state read it from the owning service when they start.

Topics and payloads are listed in `contracts/events`.
