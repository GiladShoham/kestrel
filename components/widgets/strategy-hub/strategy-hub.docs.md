---
description: The strategy marketplace, where people browse, compare and clone templates.
owner: strategies
labels: widget, strategies
---

# Strategy hub

```tsx
import { StrategyHub } from '@kestrel/widgets/strategy-hub';

<StrategyHub cloneBlockedReason={reasonAgainst('strategy:create')} />;
```

It loads the templates and their backtests itself, so the page only passes what the user may not do. It needs a `QueryClientProvider` above it.

- **Browse** filters templates by text, signal and risk, and shows the backtest of the selected one.
- **Compare returns** puts up to four templates side by side.
- **Clone template** opens a form filled in from the template. The new strategy appears on the strategies page, paused.

Each template is backtested once and kept in `reportCache` until the page is reloaded.
