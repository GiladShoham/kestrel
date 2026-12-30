---
description: Reads a strategy's signal from past prices and turns it into the order that follows it.
owner: strategies
labels: engine, strategies
---

# Strategy runner

Used live by `services/strategies` and on past prices by `engine/backtester`, so both trade by the same rules.

```ts
import { orderForSignal, readSignal } from '@kestrel/engine/strategy-runner';

const signal = readSignal({ kind: 'momentum', lookback: 60 }, prices); // 'long'
const draft = orderForSignal(strategy, signal, 100); // buys the missing shares, or null
```

| Kind | Long | Short | Flat |
| --- | --- | --- | --- |
| `momentum` | Fast average above the slow one | Fast average below | Never |
| `mean-reversion` | 2 deviations under the average | 2 deviations over | Within half a deviation |
| `breakout` | Above the recent range | Below the recent range | Never |

Anything in between is `hold`: keep the current position. The fast average covers a quarter of the lookback.

Without a `lookback`, `readSignal` uses the default of the kind from `engine/strategy-templates`. `minimumLookback(kind)` is the shortest one worth using.
