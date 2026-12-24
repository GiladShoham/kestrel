---
description: Names the state of something in a word, with a mark and a colour per tone.
owner: design-system
labels: ui, status
---

# Badge

```tsx
import { Badge } from '@kestrel/ui/badge';

<Badge tone="positive">Running</Badge>;
```

| Tone | Mark | Use for |
| --- | --- | --- |
| `neutral` | Ring | Idle or finished without a result |
| `active` | Half disc | In progress |
| `positive` | Disc | Done or healthy |
| `negative` | Cross | Refused or failed |
| `warning` | Triangle | Needs attention |

The marks differ in shape, so the state is readable without colour.
