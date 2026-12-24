---
description: Settings for simulating a strategy on past prices.
owner: strategies
labels: widget, strategies
---

# Backtest form

```tsx
import { BacktestForm } from '@kestrel/widgets/backtest-form';

<BacktestForm
  symbols={['ORCA', 'VELA']}
  initial={{ kind: 'momentum', symbol: 'ORCA', lookback: 20, tradeSize: 100 }}
  onSubmit={start}
  isRunning={isRunning}
/>;
```

The form keeps its own state and calls `onSubmit` with a complete request. The browser checks the ranges, and the strategies service checks them again.
