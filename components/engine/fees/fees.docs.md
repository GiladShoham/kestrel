---
description: Works out what a trade costs in commission and exchange fees.
owner: execution
labels: engine, orders
---

# Fees

One fee schedule for estimates, real fills and backtests, so the three always agree.

```ts
import { estimateFee } from '@kestrel/engine/fees';

estimateFee({ side: 'buy', quantity: 1000, price: 50 }); // 3.5
```

| Part | Rate |
| --- | --- |
| Commission | $0.0035 per share, at least $0.35, at most 1% of the trade |
| Exchange fee | 0.00278% of the trade, sells only |

The result is in dollars, rounded to cents.
