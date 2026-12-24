---
description: Generic keyed table in memory, the storage behind every store.
owner: platform
labels: data, storage
---

# In-memory database

Stores under `data/` are built on it. Services use those stores and never a table directly.

```ts
import { createTable } from '@kestrel/data/in-memory-db';

const users = createTable<User>({ keyOf: (user) => user.id, seed: [{ id: 'maya', name: 'Maya', role: 'trader' }] });
users.put({ id: 'noa', name: 'Noa', role: 'risk-manager' });
users.get('noa');
```

Rows are copied when written and when read. Data lasts as long as the process.
