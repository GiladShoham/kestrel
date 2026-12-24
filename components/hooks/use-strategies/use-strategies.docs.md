---
description: Lists, runs, pauses and backtests strategies from React components.
owner: strategies
labels: hook, strategies
---

# useStrategies

```tsx
import { useBacktest, useStrategies } from '@kestrel/hooks/use-strategies';

const { strategies, run, pause, changingId } = useStrategies();
const { report, start, isRunning } = useBacktest();
```

The list refreshes every two seconds, so a change by a colleague or by the kill switch shows up by itself. `useBacktest` keeps the last report until the page is reloaded.
