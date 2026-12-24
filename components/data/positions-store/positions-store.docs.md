---
description: Keeps the current position of every book in every instrument.
owner: execution
labels: data, portfolio
---

# Positions store

Owned by `services/portfolio`. It starts empty, and the service rebuilds it from the fills of the session.

```ts
import { createPositionsStore } from '@kestrel/data/positions-store';

const store = createPositionsStore();
store.get('manual', 'ORCA');
```

The key is the book and the symbol together, so two strategies can hold the same instrument.
