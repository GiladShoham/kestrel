---
description: The catalogue of strategy templates, and how a template becomes a strategy.
owner: strategies
labels: engine, strategies
---

# Strategy templates

```ts
import { createFromTemplate, findTemplate, listTemplates } from '@kestrel/engine/strategy-templates';

const template = findTemplate('steady-trend');
const strategy = createFromTemplate(template, { name: 'My trend', symbol: 'ORCA', lookback: 40, tradeSize: 50 }, id);
```

A new strategy starts paused, so someone always decides when it goes live. It keeps the `templateId` it came from.

`defaultLookback(kind)` is what a signal uses when no lookback is given. A clone with a lookback too short for its signal gets the shortest one that works.

Templates live in `catalogue.ts`. The symbol and trade size of a template are a starting point for the clone form and the settings of its published backtest.
