---
description: Colours a number by whether it went up or down.
owner: design-system
labels: ui, data
---

# Delta

```tsx
import { Delta } from '@kestrel/ui/delta';

<Delta value={0.0125} hasArrow>
  +1.25%
</Delta>;
```

The caller formats the text and keeps the sign in it, so the direction never depends on colour alone. Use `hasArrow` where people scan a column for movers.
