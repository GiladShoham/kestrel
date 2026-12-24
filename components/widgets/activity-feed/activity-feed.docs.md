---
description: Running list of what happened on the desk, newest first.
owner: platform
labels: widget, notifications
---

# Activity feed

```tsx
import { ActivityFeed } from '@kestrel/widgets/activity-feed';

<ActivityFeed entries={entries} />;
```

Ordinary entries are plain text. Only warnings and critical entries get a mark, so they stand out while scanning.
