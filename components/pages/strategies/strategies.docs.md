---
description: All deployed strategies with today's result and controls to run or pause them.
owner: strategies
labels: page, strategies
---

# Strategies page

At `/strategies`.

```tsx
import { StrategiesPage } from '@kestrel/pages/strategies';

<Route path="/strategies" element={<StrategiesPage />} />;
```

The controls are disabled for roles that may not use them and while the kill switch is on. After a reset each strategy has to be run again by hand.
