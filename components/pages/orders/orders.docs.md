---
description: Every order of the session with filters, next to a ticket for a new one.
owner: execution
labels: page, orders
---

# Orders page

At `/orders`.

```tsx
import { OrdersPage } from '@kestrel/pages/orders';

<Route path="/orders" element={<OrdersPage />} />;
```

Filters: all, working, manual and rejected. People who may not cancel see no cancel buttons.
