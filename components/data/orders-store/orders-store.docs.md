---
description: Keeps the orders of the session and their fills.
owner: execution
labels: data, orders
---

# Orders store

Owned by `services/orders`. Everyone else reads orders through that service.

```ts
import { createOrdersStore, seedOrders } from '@kestrel/data/orders-store';

const store = createOrdersStore(seedOrders(new Date()));
store.listWorking(); // open and partially filled
```

`seedOrders(now)` returns the same believable morning of trading every time, placed relative to `now`.
