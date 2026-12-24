---
description: Table of what the desk holds per book, valued at live prices.
owner: execution
labels: widget, portfolio
---

# Positions table

```tsx
import { PositionsTable } from '@kestrel/widgets/positions-table';

<PositionsTable positions={summary.positions} strategyNames={{ 'orca-trend': 'Orca trend' }} />;
```

Short positions have negative shares and a negative value. A book that has closed its position stays in the list with zero shares, because its realised profit still counts today.
