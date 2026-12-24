---
description: Typed client for running, pausing and backtesting strategies.
owner: strategies
labels: client, strategies
---

# Strategies client

```ts
import { createStrategiesClient } from '@kestrel/clients/strategies';

const strategies = createStrategiesClient({ baseUrl: '/api/strategies' });
await strategies.pause('orca-trend');
const report = await strategies.backtest({ kind: 'momentum', symbol: 'ORCA', lookback: 20, tradeSize: 100 });
```

`cloneTemplate` adds a new strategy that starts paused.

`run` fails with status 409 while the kill switch is on.
