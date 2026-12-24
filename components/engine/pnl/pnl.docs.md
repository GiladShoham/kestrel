---
description: Turns fills into positions, and positions into profit and exposure.
owner: execution
labels: engine, portfolio
---

# P&L

```ts
import { applyFill, emptyPosition, markPosition, summarisePositions } from '@kestrel/engine/pnl';

const position = applyFill(emptyPosition('manual', 'ORCA'), { side: 'buy', quantity: 100, price: 180, fee: 0.35 });
summarisePositions([markPosition(position, 182)]).dayPnl; // 199.65
```

- Average cost: adding to a position moves the average price, reducing it books profit.
- Trading through zero closes the old side and opens the new one at the fill price.
- `dayPnl` is realised plus unrealised profit, minus fees.
- `grossExposure` nets books within an instrument first, then adds the absolute values.

All functions are pure and return new objects.
