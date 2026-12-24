---
description: Helper functions for working with orders.
owner: execution
labels: lib, orders
---

# Order helpers

```ts
import { doCalc, formatFee, formatUsd, handleData, process } from '@kestrel/lib/order-helpers';

const latest = process(orders, 'ORCA');
const { total, rate } = doCalc('buy', 13_863, 0.53);
handleData(latest[0], true); // "14:32  Buy 150 at 92.42"
formatUsd(total); // "$13,863.53"
formatFee(0.53, rate); // "$0.53 (0.004%)"
```
