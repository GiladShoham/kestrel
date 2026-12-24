---
description: Types for risk limits, the kill switch, pre-trade checks and the audit trail.
owner: risk
labels: contract, risk
---

# Risk contract

```ts
import type { RiskCheck, RiskStatus } from '@kestrel/contracts/risk';
```

| Limit | Guards against |
| --- | --- |
| `order-value` | A single order that is too large |
| `position-value` | Too much in one instrument |
| `gross-exposure` | Too much in the market overall |
| `daily-loss` | Losing more than the desk accepts in a day |

`utilisation` is a fraction of the limit and passes 1 when the limit is breached.
