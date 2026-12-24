---
description: Clock and date formatting, and small date arithmetic.
owner: platform
labels: lib, formatting
---

# Time

Timestamps travel as ISO 8601 strings. Format them only when showing them.

```ts
import { formatTime, minutesBefore } from '@kestrel/lib/time';

formatTime(order.placedAt); // "14:32:05"
formatTime(order.placedAt, { seconds: false }); // "14:32"
minutesBefore(new Date(), 30);
```

Times are shown in the reader's time zone.
