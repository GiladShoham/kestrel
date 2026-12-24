---
description: Profit of the desk today, its parts, and its path through the session.
owner: execution
labels: widget, portfolio, chart
---

# P&L chart

```tsx
import { PnlChart } from '@kestrel/widgets/pnl-chart';

<PnlChart history={pnlHistory} summary={summary} />;
```

The headline is realised plus unrealised profit, minus fees. The figures follow live prices every second, while the curve gets a point every five, so its end can trail the headline a little.
