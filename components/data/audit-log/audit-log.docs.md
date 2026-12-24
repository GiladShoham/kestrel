---
description: Append-only record of who changed limits or used the kill switch.
owner: risk
labels: data, risk, audit
---

# Audit log

Owned by `services/risk`. Entries can be added and read, never changed or removed.

```ts
import { createAuditLog } from '@kestrel/data/audit-log';

const audit = createAuditLog();
audit.record({ actor: 'noa', action: 'Reset kill switch', detail: 'Feed is back' });
```
