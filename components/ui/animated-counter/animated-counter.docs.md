---
description: A number that counts from its previous value to the new one.
owner: design-system
labels: ui, data, motion
---

# Animated counter

```tsx
import { AnimatedCounter } from '@kestrel/ui/animated-counter';

<AnimatedCounter value={total} format={(value) => value.toFixed(1)} />;
```

Use it for totals that change after an action, so people notice the change. Not for live prices, which change too often. People who prefer reduced motion see the new value at once.
