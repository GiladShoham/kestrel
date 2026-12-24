---
description: Dense table with sortable columns, row selection and a sticky header.
owner: design-system
labels: ui, data
---

# Data table

Knows nothing about what a row is. The caller describes each column.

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

- A column with `sortBy` gets a sort button. Clicking goes through descending, ascending and the order the table opened with.
- `defaultSort` sets the order the table opens with, such as `{ columnId: 'symbol', direction: 'ascending' }`. Without it the rows open in the order of `rows`.
- `onSelectRow` makes rows clickable and reachable with the keyboard. Pair it with `selectedKey`.
- `isOptional` columns disappear when the table itself is narrow, whatever the size of the window.
- `emptyText` should say what will appear here.
