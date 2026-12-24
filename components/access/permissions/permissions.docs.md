---
description: The single place that decides what each role may do.
owner: platform
labels: access, security
---

# Permissions

```ts
import { assertCan, can } from '@kestrel/access/permissions';

assertCan(user, 'order:place'); // throws PermissionError, HTTP 403
can(user, 'kill-switch:reset'); // boolean, for disabling a control
```

| Action | viewer | trader | risk-manager | admin |
| --- | --- | --- | --- | --- |
| `order:place`, `order:cancel` | | yes | | yes |
| `strategy:control`, `strategy:create` | | yes | | yes |
| `backtest:run` | | yes | yes | yes |
| `kill-switch:trip` | | yes | yes | yes |
| `kill-switch:reset` | | | yes | yes |
| `risk:edit-limits` | | | yes | yes |
| `events:deliver` | | | | yes |

Traders can stop the desk but not restart it: that takes someone from risk. `events:deliver` is for services delivering domain events to each other.

Every service endpoint that changes state calls `assertCan`. Disabled buttons are a courtesy, not a check.
