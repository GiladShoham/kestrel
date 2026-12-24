---
description: Table of the desk's orders with status, fills and cancel.
owner: execution
labels: widget, orders
---

# Order blotter

```tsx
import { OrderBlotter } from '@kestrel/widgets/order-blotter';

<OrderBlotter orders={orders} strategyNames={{ 'orca-trend': 'Orca trend' }} onCancel={cancel} />;
```

Shows orders in the given order until someone sorts a column. Hover a rejected order to read the reason. Without `onCancel` the table is read only.
