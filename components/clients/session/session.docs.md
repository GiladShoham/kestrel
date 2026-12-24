---
description: Typed client for the signed-in user and for switching users.
owner: platform
labels: client, identity
---

# Session client

```ts
import { createSessionClient } from '@kestrel/clients/session';

const session = createSessionClient({ baseUrl: '/api/session' });
const { user, users } = await session.get();
```

The session lives in an HTTP-only cookie set by the gateway. The page never sees a token.
