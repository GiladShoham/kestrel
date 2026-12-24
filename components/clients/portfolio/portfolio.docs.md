---
description: Typed client for positions, exposure and desk P&L.
owner: execution
labels: client, portfolio
---

# Portfolio client

```ts
import { createPortfolioClient } from '@kestrel/clients/portfolio';

const portfolio = createPortfolioClient({ baseUrl: '/api/portfolio' });
const { dayPnl, positions } = await portfolio.getSummary();
```
