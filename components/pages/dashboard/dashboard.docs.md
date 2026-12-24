---
description: The whole desk on one screen, from prices to positions, orders and risk.
owner: execution
labels: page
---

# Dashboard page

The start page at `/`. It connects the hooks to the widgets and adds no logic of its own.

```tsx
import { DashboardPage } from '@kestrel/pages/dashboard';

<Route path="/" element={<DashboardPage />} />;
```

Selecting an instrument in the watchlist puts it in the order ticket. Limits are read only here. They change on the risk page.
