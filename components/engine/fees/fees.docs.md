---
description: Works out what a trade costs in commission and exchange fees.
owner: execution
labels: engine, orders
---

# Fees

One place for fees, used by estimates, real fills and backtests.

```ts
import { estimateFee } from '@kestrel/engine/fees';

estimateFee({ side: 'buy', quantity: 1000, notional: 50_000, venue: 'exchange' }); // 3.5
```

| Part | Exchange | Dark pool |
| --- | --- | --- |
| Commission per share | $0.0035 | $0.0010 |
| Exchange fee, sells only | 0.00278% of the trade | None |

At both venues the commission is at least $0.35 and at most 1% of the trade. The result is in dollars, rounded to cents.
