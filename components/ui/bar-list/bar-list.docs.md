---
description: Compares a few values as horizontal bars around zero.
owner: design-system
labels: ui, chart
---

# Bar list

```tsx
import { BarList } from '@kestrel/ui/bar-list';

<BarList
  label="Return by region"
  items={[
    { id: 'north', label: 'North', value: 0.12, valueText: '+12%' },
    { id: 'south', label: 'South', value: -0.04, valueText: '−4%' },
  ]}
/>;
```

All bars share one scale and one zero line. The value is always written out next to its bar. Sort the items before passing them in. For more than about ten items, use a table.
