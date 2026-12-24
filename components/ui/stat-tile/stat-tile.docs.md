---
description: Shows one figure with its name and optional context.
owner: design-system
labels: ui, data
---

# Stat tile

```tsx
import { StatTile } from '@kestrel/ui/stat-tile';

<StatTile label="Unrealised" value="+$1,240" trend="up" />;
```

The caller formats the value. `trend` only adds colour, so keep the sign in the text. Leave `trend` out for figures that are neither good nor bad, such as exposure.
