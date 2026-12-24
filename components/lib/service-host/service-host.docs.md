---
description: Runs a Hono app as a Kestrel service, with ports, health check, error format and background tasks.
owner: platform
labels: lib, http, service
---

# Service host

What every service process has in common, and nothing about any domain.

```ts
import { createServiceApp, runEvery, startService } from '@kestrel/lib/service-host';

const app = createServiceApp('orders');
app.get('/', (c) => c.json([]));

startService('orders', app);
runEvery(1000, () => matchOpenOrders());
```

## Ports

| Service | Port | Override |
| --- | --- | --- |
| gateway | 4710 | `KESTREL_GATEWAY_PORT` |
| market-data | 4711 | `KESTREL_MARKET_DATA_PORT` |
| strategies | 4712 | `KESTREL_STRATEGIES_PORT` |
| orders | 4713 | `KESTREL_ORDERS_PORT` |
| risk | 4714 | `KESTREL_RISK_PORT` |
| portfolio | 4715 | `KESTREL_PORTFOLIO_PORT` |
| notifications | 4716 | `KESTREL_NOTIFICATIONS_PORT` |

Services listen on the loopback address only.

## Errors

Throw any error with a numeric `status` and the caller gets that status with `{ "error": message }`. Anything else is logged and becomes a 500.
