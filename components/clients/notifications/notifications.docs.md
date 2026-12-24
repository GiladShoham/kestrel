---
description: Typed client for the desk's recent activity.
owner: platform
labels: client, notifications
---

# Notifications client

```ts
import { createNotificationsClient } from '@kestrel/clients/notifications';

const notifications = createNotificationsClient({ baseUrl: '/api/notifications' });
const [latest] = await notifications.list();
```
