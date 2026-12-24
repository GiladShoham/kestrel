import type { MarkedPosition } from '@kestrel/contracts/portfolio';
import { formatMoney, formatPrice, formatQuantity } from '@kestrel/lib/money';
import { DataTable, type DataTableColumn } from '@kestrel/ui/data-table';
import { Delta } from '@kestrel/ui/delta';

export interface PositionsTableProps {
  positions: MarkedPosition[];
  /** Name of each strategy by id. The manual book shows as Manual. */
  strategyNames?: Record<string, string>;
}

/** What the desk holds, per book and instrument, at live prices. */
export function PositionsTable({ positions, strategyNames = {} }: PositionsTableProps) {
  const bookName = ({ book }: MarkedPosition) => (book === 'manual' ? 'Manual' : (strategyNames[book] ?? book));

  const columns: DataTableColumn<MarkedPosition>[] = [
    {
      id: 'symbol',
      header: 'Instrument',
      sortBy: (position) => position.symbol,
      cell: (position) => <strong>{position.symbol}</strong>,
    },
    { id: 'book', header: 'Book', sortBy: bookName, cell: bookName },
    {
      id: 'quantity',
      header: 'Shares',
      align: 'end',
      sortBy: (position) => position.quantity,
      cell: (position) => formatQuantity(position.quantity),
    },
    {
      id: 'average',
      header: 'Average',
      align: 'end',
      isOptional: true,
      cell: ({ quantity, averagePrice }) => (quantity === 0 ? '' : formatPrice(averagePrice)),
    },
    {
      id: 'last',
      header: 'Last',
      align: 'end',
      isOptional: true,
      cell: (position) => formatPrice(position.lastPrice),
    },
    {
      id: 'value',
      header: 'Value',
      align: 'end',
      sortBy: (position) => position.marketValue,
      cell: (position) => formatMoney(position.marketValue),
    },
    profitColumn('unrealised', 'Unrealised', (position) => position.unrealisedPnl),
    profitColumn('realised', 'Realised', (position) => position.realisedPnl),
  ];

  return (
    <DataTable
      label="Positions"
      columns={columns}
      rows={positions}
      getRowKey={(position) => `${position.book}/${position.symbol}`}
      emptyText="No positions. The first fill will open one"
    />
  );
}

function profitColumn(
  id: string,
  header: string,
  pick: (position: MarkedPosition) => number,
): DataTableColumn<MarkedPosition> {
  return {
    id,
    header,
    align: 'end',
    sortBy: pick,
    cell: (position) => <Delta value={pick(position)}>{formatMoney(pick(position), { signed: true })}</Delta>,
  };
}
