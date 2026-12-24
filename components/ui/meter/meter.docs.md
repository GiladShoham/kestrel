---
description: Shows how much of a fixed allowance is used.
owner: design-system
labels: ui, data
---

# Meter

```tsx
import { Meter } from '@kestrel/ui/meter';

<Meter label="Gross exposure" value={0.63} valueText="$317K of $500K" />;
```

`value` is a fraction, so 0.63 fills 63% of the track. The tick marks 80%, where attention starts. The caller decides the `level`. Say it in words too, because the colour of the bar is only a hint.
