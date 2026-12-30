---
description: The browser app of the desk, with navigation, sign-in and the kill switch on every page.
owner: platform
labels: app
---

# Web app

Port 4700. Vite serves it and forwards `/api` to the gateway, the only backend it knows.

```tsx
import { App } from '@kestrel/apps/web';

createRoot(root).render(<App />);
```

| Path | Page |
| --- | --- |
| `/` | Dashboard |
| `/orders` | Orders |
| `/strategies` | Strategies |
| `/marketplace` | Marketplace |
| `/risk` | Risk |
| `/backtest` | Backtest |

The header holds the kill switch, so it is one click away from anywhere. While trading is stopped, a striped banner on every page says who stopped it and why.

`main.tsx` starts the app and loads the Archivo typeface.
