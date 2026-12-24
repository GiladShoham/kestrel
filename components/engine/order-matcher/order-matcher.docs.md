---
description: Decides how much of an order trades against the current quote, and at what price.
owner: execution
labels: engine, orders
---

# Order matcher

A simulated exchange in one pure function. Buys trade at the ask, sells at the bid.

```ts
import { matchOrder } from '@kestrel/engine/order-matcher';

matchOrder(order, quote); // { quantity: 200, price: 182.41 } or null
```

A match never exceeds the size shown on the quote, so a large order fills in several steps.
