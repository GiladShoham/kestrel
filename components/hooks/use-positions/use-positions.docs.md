---
description: Live positions, exposure and P&L of the desk for React components.
owner: execution
labels: hook, portfolio
---

# usePositions

```tsx
import { usePositions } from '@kestrel/hooks/use-positions';

const { summary, pnlHistory } = usePositions();
```

`summary` is undefined until the portfolio service answers for the first time.
