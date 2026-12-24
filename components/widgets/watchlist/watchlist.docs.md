---
description: Live prices of every instrument, with the shape of the session.
owner: execution
labels: widget, market-data
---

# Watchlist

```tsx
import { Watchlist } from '@kestrel/widgets/watchlist';

<Watchlist quotes={quotes} history={history} selectedSymbol={symbol} onSelect={setSymbol} />;
```

The list opens in alphabetical order. Sort by last price or change with the column headers, for example to bring the biggest gains to the top.

The sparkline runs through the session and ends at the live price. Its dashed line is the previous close, the same reference as the change column.
