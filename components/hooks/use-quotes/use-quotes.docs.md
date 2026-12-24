---
description: Live quotes and session price history for React components.
owner: execution
labels: hook, market-data
---

# useQuotes

```tsx
import { usePriceHistory, useQuotes } from '@kestrel/hooks/use-quotes';

const quotes = useQuotes();
const history = usePriceHistory(['ORCA', 'VELA']);
```

`useQuotes` opens one event stream per call, so call it in the page and pass the quotes down. `usePriceHistory` refreshes once a minute.
