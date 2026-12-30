---
description: Judges orders against the desk's limits and measures how much of each limit is used.
owner: risk
labels: engine, risk
---

# Risk rules

```ts
import { checkOrder, measureUsage } from '@kestrel/engine/risk-rules';

checkOrder(draft, 182.4, { killSwitch, limits, portfolio });
// { allowed: false, violations: [{ rule: 'order-value', message: 'Order value would be ...' }] }

measureUsage(limits, portfolio, largestOrder);
```

## Rules

- While the kill switch is on, every order is refused.
- `order-value` applies to every order.
- `position-value`, `gross-exposure` and `daily-loss` apply to orders that open or grow a position. An order that only reduces one passes, so the desk can always get out.
- An order may use a limit fully. It is refused once it goes over.

`measureUsage` reports `utilisation` in percent. Usage turns to `warning` at 80% of a limit and `breached` at 100%.
