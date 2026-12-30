---
description: One automated strategy with today's result and the control to run or pause it.
owner: strategies
labels: widget, strategies
---

# Strategy card

```tsx
import { StrategyCard } from '@kestrel/widgets/strategy-card';

<StrategyCard
  strategy={strategy}
  dayPnl={pnlByBook[strategy.id] ?? 0}
  heldQuantity={300}
  prices={history[strategy.symbol] ?? []}
  onRun={() => run(strategy.id)}
  onPause={() => pause(strategy.id)}
/>;
```

The line is the price of the instrument, not the profit of the strategy, so it stays neutral in colour. `Origin` tells strategies cloned in the marketplace from our own. Pausing stops new orders and leaves the position open.
