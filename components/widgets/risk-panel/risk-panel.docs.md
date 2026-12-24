---
description: Shows how much of each risk limit is used, and lets risk staff change the limits.
owner: risk
labels: widget, risk
---

# Risk panel

```tsx
import { RiskPanel } from '@kestrel/widgets/risk-panel';

<RiskPanel usage={usage} onLimitChange={updateLimit} />;
```

For order value, the amount used is the largest order accepted today.

The tick on each meter marks 80%, where a limit turns to "near limit". Without `onLimitChange` the panel is read only, which is how the dashboard uses it.
