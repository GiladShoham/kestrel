---
description: Typed client for placing, cancelling, listing and estimating orders.
owner: execution
labels: client, orders
---

# Orders client

```ts
import { createOrdersClient } from '@kestrel/clients/orders';

const orders = createOrdersClient({ baseUrl: '/api/orders' });
const order = await orders.place({ symbol: 'ORCA', side: 'buy', type: 'market', quantity: 100 });
if (order.status === 'rejected') console.log(order.rejectReason);
```

`cancelAll()` cancels every working order on the desk. `cancelAll('ORCA')` only those in one instrument.

A risk rejection is a normal answer, not an error. Errors mean the request itself was wrong or not allowed.
