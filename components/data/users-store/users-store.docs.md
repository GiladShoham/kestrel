---
description: Read-only directory of the people on the desk and their roles.
owner: platform
labels: data, identity
---

# Users store

Owned by `services/gateway`, which signs people in.

```ts
import { createUsersStore } from '@kestrel/data/users-store';

createUsersStore().get('noa'); // { id: 'noa', name: 'Noa Barak', role: 'risk-manager' }
```
