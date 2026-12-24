---
description: Endpoints that change many orders in one request.
owner: execution
labels: service, orders
---

# Bulk orders

`services/orders` mounts these endpoints under `/bulk` and shares its store and event bus with them, so they run in the same process and see the same orders.

```ts
import { createBulkOrders } from '@kestrel/services/bulk-orders';

app.route('/bulk', createBulkOrders({ store, bus }));
```

| Endpoint | Body | Does |
| --- | --- | --- |
| `POST /cancel-all` | `{ symbol? }` | Cancels every working order, or only those in one instrument |

Returns the cancelled orders. Each one is also announced as `order.cancelled`, the same as when it is cancelled by itself.
