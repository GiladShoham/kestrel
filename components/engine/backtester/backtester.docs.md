---
description: Replays a strategy over past daily prices and reports how it would have done.
owner: strategies
labels: engine, strategies
---

# Backtester

```ts
import { runBacktest } from '@kestrel/engine/backtester';

const report = runBacktest({ kind: 'momentum', symbol: 'ORCA', lookback: 20, tradeSize: 100 }, history);
report.totalReturn; // 0.083, which is 8.3%
```

It trades with the signals of `engine/strategy-runner`, the accounting of `engine/pnl` and the prices of `engine/fees`, so a backtest and the live desk differ only in their price history.

## What it leaves out

- Orders fill in full at the close of the day. There is no spread and no market impact.
- The capital behind `totalReturn` and `maxDrawdown` is the trade size times the first price.
- `winRate` counts trades that reduced or closed a position.
