---
description: Browse, compare and clone strategy templates.
owner: strategies
labels: page, strategies
---

# Marketplace page

At `/marketplace`.

```tsx
import { MarketplacePage } from '@kestrel/pages/marketplace';

<Route path="/marketplace" element={<MarketplacePage />} />;
```

Everyone can browse. Backtest results need `backtest:run`, and cloning needs `strategy:create`.
