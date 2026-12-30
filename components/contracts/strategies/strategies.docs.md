---
description: Types for automated strategies and backtest reports.
owner: strategies
labels: contract, strategies
---

# Strategies contract

A `Strategy` trades one instrument with one kind of signal. A `BacktestReport` tells how the same signal would have done on past prices.

```ts
import type { BacktestRequest, Strategy } from '@kestrel/contracts/strategies';
```

| Kind | Idea |
| --- | --- |
| `momentum` | Follow the trend of a fast average against a slow one |
| `mean-reversion` | Fade moves far from the recent average |
| `breakout` | Join a move out of the recent range |

`strategyKindNames` holds the name to show for each kind.

A `StrategyTemplate` is a starting point in the marketplace. Cloning one with a `CloneRequest` gives a new `Strategy` that remembers its `templateId`.

`totalReturn`, `maxDrawdown` and `winRate` are fractions, so 0.05 means 5%.
