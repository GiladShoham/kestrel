---
description: Row of small buttons for picking one of a few values.
owner: design-system
labels: ui, input
---

# Choice chips

```tsx
import { ChoiceChips } from '@kestrel/ui/choice-chips';

<ChoiceChips
  label="Quantity presets"
  choices={[
    { value: 100, label: '100' },
    { value: 500, label: '500' },
  ]}
  value={quantity}
  onChange={setQuantity}
/>;
```

Good for two to five short choices, or as shortcuts next to a free input. For longer lists use `SelectField` from `ui/field`.
