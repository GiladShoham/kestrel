---
description: Modal window that asks for a decision.
owner: design-system
labels: ui, overlay
---

# Dialog

```tsx
import { Dialog } from '@kestrel/ui/dialog';

<Dialog title="Stop all trading?" isOpen={isOpen} onClose={close}>
  <p>Working orders will be cancelled.</p>
</Dialog>;
```

Built on the native `dialog` element, which traps the focus and gives it back on close. Escape and a click outside call `onClose`. The parent owns `isOpen`. The content is mounted only while the dialog is open, so forms inside start fresh.
