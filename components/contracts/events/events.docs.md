---
description: Topics and payload types of the domain events that services exchange.
owner: platform
labels: contract, events
---

# Events contract

`DomainEvents` maps every topic to its payload. Pass it to the event bus to get typed `publish` and `subscribe`.

```ts
import type { DomainEvents } from '@kestrel/contracts/events';
import { createEventBus } from '@kestrel/lib/event-bus';

const bus = createEventBus<DomainEvents>();
```

| Topic | Published by | Consumed by |
| --- | --- | --- |
| `order.placed` | orders | notifications |
| `order.filled` | orders | portfolio, notifications |
| `order.cancelled` | orders | notifications |
| `order.rejected` | orders | notifications |
| `strategy.status-changed` | strategies | notifications |
| `risk.kill-switch-changed` | risk | orders, strategies, notifications |
| `risk.limit-breached` | risk | notifications |
| `risk.limit-usage-changed` | risk | Open to any service |

`risk.limit-usage-changed` carries the usage of a limit each time its level changes, in both directions.

Topics are strings on the wire, so renaming one or changing a payload affects services that never import each other. Check every consumer in the table first.
