---
description: Typed client for limits, pre-trade checks, the kill switch and the audit trail.
owner: risk
labels: client, risk
---

# Risk client

```ts
import { createRiskClient } from '@kestrel/clients/risk';

const risk = createRiskClient({ baseUrl: '/api/risk' });
await risk.tripKillSwitch('Prices look stale');
const { killSwitch, usage } = await risk.getStatus();
```

Tripping and resetting both need a reason. It goes to the audit trail.
