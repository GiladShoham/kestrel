---
description: Keeps the deployed strategies, their settings and whether they run.
owner: strategies
labels: data, strategies
---

# Strategies store

Owned by `services/strategies`.

```ts
import { createStrategiesStore, seedStrategies } from '@kestrel/data/strategies-store';

const store = createStrategiesStore(seedStrategies());
```

The seed holds six strategies, four of them running.
