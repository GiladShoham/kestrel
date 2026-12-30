---
description: Button that cancels all working orders after listing them for confirmation.
owner: execution
labels: widget, orders
---

# Cancel orders

```tsx
import { CancelOrders } from '@kestrel/widgets/cancel-orders';

<CancelOrders orders={orders} onConfirm={cancelAll} isBusy={isCancellingAll} />;
```

Pass all orders: the widget picks the working ones, and is disabled when there are none. The dialog lists what is left to trade of each order, so nobody cancels a colleague's order by surprise.
