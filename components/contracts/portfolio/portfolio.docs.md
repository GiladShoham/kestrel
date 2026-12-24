---
description: Types for positions, valuations and desk P&L.
owner: execution
labels: contract, portfolio
---

# Portfolio contract

A book is either a strategy id or `manual`. Each book holds its own position per instrument, so a strategy and a trader can disagree about the same symbol without mixing their results.

```ts
import type { MarkedPosition, PortfolioSummary } from '@kestrel/contracts/portfolio';
```

`Position` is what trades produce. `MarkedPosition` adds the valuation at the latest price.
