---
description: Types for live quotes and price history.
owner: execution
labels: contract, market-data
---

# Market data contract

`Quote` is the top of the book for one instrument. `PricePoint[]` is a price series, oldest first.

```ts
import type { PricePoint, Quote } from '@kestrel/contracts/market-data';
```

`Quote.change` is a fraction of the previous close, so 0.05 means 5%.
