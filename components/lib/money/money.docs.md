---
description: Formats money, prices, percentages and share counts the same way everywhere.
owner: platform
labels: lib, formatting
---

# Money

```ts
import { formatMoney, formatPercent, formatPrice } from '@kestrel/lib/money';

formatMoney(-1840.2, { signed: true }); // "−$1,840"
formatMoney(1_240_000, { compact: true }); // "$1.2M"
formatPercent(0.0125, { signed: true }); // "+1.25%"
formatPrice(182.4); // "182.40"
```

## Percentages are fractions

Every ratio on the desk is a fraction: 0.05 is 5%. `formatPercent` multiplies by 100, so never do it before calling.

Losses use a real minus sign, which lines up with the plus sign in tables. A value that rounds to zero has no sign.
