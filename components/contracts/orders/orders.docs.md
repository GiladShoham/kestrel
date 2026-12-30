---
description: Types for orders, fills and cost estimates shared by the desk UI and the services.
owner: execution
labels: contract, orders
---

# Orders contract

The vocabulary of the order lifecycle. A draft becomes an order, an order collects fills.

```ts
import { isWorking, type Order, type OrderDraft } from '@kestrel/contracts/orders';

const draft: OrderDraft = { symbol: 'ORCA', side: 'buy', type: 'limit', quantity: 200, limitPrice: 182.4 };
```

## Venues

`venue` is where the order trades: `exchange` or `dark-pool`. A draft without one goes to the exchange, which is also where strategies trade.

## Lifecycle

| Status | Meaning |
| --- | --- |
| `open` | Accepted, nothing traded yet |
| `partially-filled` | Some quantity traded, the rest is working |
| `filled` | Done |
| `cancelled` | Stopped by a person or by the kill switch. Earlier fills stand |
| `rejected` | Never accepted, see `rejectReason` |

`isWorking(order)` is true for the first two.
