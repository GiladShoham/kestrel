---
description: Starts an action, with variants for ordinary, order and emergency actions.
owner: design-system
labels: ui, input
---

# Button

```tsx
import { Button } from '@kestrel/ui/button';

<Button variant="primary" onClick={save}>
  Save limit
</Button>;
```

| Variant | Use for |
| --- | --- |
| `primary` | The main action of a form |
| `secondary` | Everything else |
| `quiet` | Actions repeated in table rows |
| `buy`, `sell` | Sending an order, nothing else |
| `danger` | Stopping the desk |

`isBusy` disables the button while the action runs, so it cannot be sent twice. The button defaults to `type="button"`, so pass `type="submit"` inside forms.
