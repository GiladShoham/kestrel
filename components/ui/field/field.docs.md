---
description: Labelled form controls for text, numbers and choices.
owner: design-system
labels: ui, input
---

# Field

```tsx
import { SelectField, TextField } from '@kestrel/ui/field';

<TextField label="Quantity" type="number" value={quantity} onChange={setQuantity} error={error} />
<SelectField label="Instrument" value={symbol} options={options} onChange={setSymbol} />
```

Both are controlled and give the new value to `onChange`, always as text. `TextField` passes other input attributes through, such as `min` or `inputMode`.

`unit` shows what the number counts, inside the input. It is decoration for the eye, so the label or the hint should make sense without it.

`error` replaces `hint` and is announced with the input. Say what to do, not only that the value is wrong. A label is always required. Hide it with `isLabelHidden` where the context makes it obvious.
