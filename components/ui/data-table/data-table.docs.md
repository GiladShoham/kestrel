---
description: Dense table with sortable columns, row selection and a sticky header.
owner: design-system
labels: ui, data
---

# Data table

The caller describes each column.

```tsx
import { DataTable, type DataTableColumn } from '@kestrel/ui/data-table';

const columns: DataTableColumn<Quote>[] = [
  { id: 'symbol', header: 'Symbol', cell: (quote) => quote.symbol, sortBy: (quote) => quote.symbol },
  { id: 'last', header: 'Last', align: 'end', cell: (quote) => formatPrice(quote.last), sortBy: (quote) => quote.last },
];

<DataTable
  label="Quotes"
  columns={columns}
  rows={quotes}
  getRowKey={(quote) => quote.symbol}
  emptyText="No quotes yet"
/>;
```

- A column with `sortBy` gets a sort button. Clicking goes through descending, ascending and the original order.
- `onSelectRow` makes rows clickable and reachable with the keyboard. Pair it with `selectedKey`.
- `isOptional` columns disappear when the table itself is narrow, whatever the size of the window.
- `strategyKindColumn(getKind)` is a ready-made column for tables of strategies. It shows the kind with its own mark.
- `emptyText` should say what will appear here.
