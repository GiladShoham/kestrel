---
description: Signs and verifies the tokens that say who is calling a service.
owner: platform
labels: access, security
---

# Session

```ts
import { createSessionToken, requireUser } from '@kestrel/access/session';

const token = createSessionToken(user);
const caller = requireUser(`Bearer ${token}`); // throws SessionError, HTTP 401
```

The gateway keeps a person's token in an HTTP-only cookie and forwards it as a bearer header, so services check the caller themselves and trust nobody's word for it.

`createServiceToken(name)` names a service instead of a person, with the `admin` role.

Tokens are signed with `KESTREL_SESSION_SECRET`. The fallback is for local development. The component needs Node, so it never reaches the browser.
