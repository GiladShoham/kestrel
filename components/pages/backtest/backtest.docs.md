---
description: Tries a strategy on the past year of prices and shows how it would have done.
owner: strategies
labels: page, strategies
---

# Backtest page

At `/backtest`.

```tsx
import { BacktestPage } from '@kestrel/pages/backtest';

<Route path="/backtest" element={<BacktestPage />} />;
```

The last report stays on screen while the next one runs, and is still there when you come back from another page.
