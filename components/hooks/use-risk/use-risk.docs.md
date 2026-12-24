---
description: Limits, kill switch and audit trail of the desk for React components.
owner: risk
labels: hook, risk
---

# useRisk

```tsx
import { useRisk } from '@kestrel/hooks/use-risk';

const { killSwitch, usage, tripKillSwitch } = useRisk();
```

The status refreshes every second, so a kill switch tripped by a colleague shows up at once. Until the first answer the switch reads as off. That is safe because the services check it again on every order.
