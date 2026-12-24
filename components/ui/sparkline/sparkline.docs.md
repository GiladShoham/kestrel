---
description: Small line without axes that shows the shape of a series next to its number.
owner: design-system
labels: ui, chart
---

# Sparkline

```tsx
import { Sparkline } from '@kestrel/ui/sparkline';

<Sparkline label="ORCA today" values={prices} baseline={previousClose} />;
```

With a `baseline` the line is teal when it ends at or above it and rust when it ends below. Without one it is neutral. It fills the width of its container.

It has no tooltip and no scale. Always show the current value beside it, and use `ui/line-chart` when people need to read values.
