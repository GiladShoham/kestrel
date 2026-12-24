---
description: Typed client for quotes and price history.
owner: execution
labels: client, market-data
---

# Market data client

```ts
import { createMarketDataClient } from '@kestrel/clients/market-data';

const marketData = createMarketDataClient({ baseUrl: '/api/market-data' });
await marketData.getHistory('ORCA', 'minute');
const stop = marketData.streamQuotes((quotes) => render(quotes));
```

Services poll `getQuotes`. The browser uses `streamQuotes`.
