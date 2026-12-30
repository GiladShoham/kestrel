---
description: Switches between views of the same thing.
owner: design-system
labels: ui, navigation
---

# Tabs

```tsx
import { Tabs } from '@kestrel/ui/tabs';

<Tabs
  label="Report"
  items={[
    { id: 'table', label: 'Table' },
    { id: 'chart', label: 'Chart' },
  ]}
  activeId={activeId}
  onChange={setActiveId}
>
  {activeId === 'table' ? <ReportTable /> : <ReportChart />}
</Tabs>;
```

The parent keeps the active tab and renders its content. The left and right arrow keys move between tabs. For moving between pages, use links.
