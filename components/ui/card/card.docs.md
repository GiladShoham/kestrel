---
description: Titled panel that groups one topic on a page.
owner: design-system
labels: ui, layout
---

# Card

```tsx
import { Card } from '@kestrel/ui/card';

<Card title="Positions" isFlush>
  <PositionsTable positions={positions} />
</Card>;
```

The title names the region for screen readers. Set `isFlush` when the content is a table or list that should reach the edges. Do not nest cards.
