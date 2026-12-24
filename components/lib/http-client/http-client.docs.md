---
description: Small JSON client over fetch, with typed results, readable errors and event streams.
owner: platform
labels: lib, http
---

# HTTP client

The base of every component under `clients/`. Application code uses those typed clients instead of this one.

```ts
import { createHttpClient, HttpError } from '@kestrel/lib/http-client';

const http = createHttpClient({ baseUrl: '/api/orders' });
const orders = await http.get<Order[]>('/', { symbol: 'ORCA' });
```

- A response outside 2xx throws `HttpError` with the `status` and the reason the service gave.
- `token` adds a bearer header. Services use it to call each other.
- `stream` opens a server-sent event stream and reconnects by itself. It needs a browser.
