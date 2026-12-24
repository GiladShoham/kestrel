---
description: The signed-in user, switching users, and what their role allows.
owner: platform
labels: hook, identity, security
---

# useSession

```tsx
import { useSession } from '@kestrel/hooks/use-session';

const { user, reasonAgainst } = useSession();
const blockedReason = reasonAgainst('order:place'); // "Not available to a viewer"
```

Use `reasonAgainst` to disable a control and to say why. It is a courtesy to the user. The services check permissions themselves.
