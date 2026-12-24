import type { Quote } from '@kestrel/contracts/market-data';
import { formatPercent, formatPrice } from '@kestrel/lib/money';
import { DataTable, type DataTableColumn } from '@kestrel/ui/data-table';
import { Delta } from '@kestrel/ui/delta';
import { Sparkline } from '@kestrel/ui/sparkline';
import styles from './watchlist.module.css';

export interface WatchlistProps {
  quotes: Quote[];
  /** Prices of the session per symbol, oldest first. */
  history: Record<string, number[]>;
  selectedSymbol?: string;
  onSelect: (symbol: string) => void;
}

/** Live prices of every instrument, in alphabetical order unless someone sorts them. Selecting one hands its symbol to the page. */
export function Watchlist({ quotes, history, selectedSymbol, onSelect }: WatchlistProps) {
  const columns: DataTableColumn<Quote>[] = [
    {
      id: 'symbol',
      header: 'Instrument',
      sortBy: (quote) => quote.symbol,
      cell: ({ symbol, name }) => (
        <div className={styles.instrument}>
          <strong>{symbol}</strong>
          <span className={styles.name}>{name}</span>
        </div>
      ),
    },
    {
      id: 'session',
      header: 'Today',
      cell: ({ symbol, last, previousClose }) => (
        <div className={styles.session}>
          <Sparkline label={`${symbol} today`} values={[...(history[symbol] ?? []), last]} baseline={previousClose} />
        </div>
      ),
    },
    {
      id: 'last',
      header: 'Last',
      align: 'end',
      sortBy: (quote) => quote.last,
      cell: (quote) => formatPrice(quote.last),
    },
    {
      id: 'change',
      header: 'Change',
      align: 'end',
      sortBy: (quote) => quote.change,
      cell: ({ change }) => (
        <Delta value={change} hasArrow>
          {formatPercent(change, { signed: true })}
        </Delta>
      ),
    },
  ];

  return (
    <DataTable
      label="Watchlist"
      columns={columns}
      rows={quotes}
      getRowKey={(quote) => quote.symbol}
      defaultSort={{ columnId: 'symbol', direction: 'ascending' }}
      selectedKey={selectedSymbol}
      onSelectRow={(quote) => onSelect(quote.symbol)}
      emptyText="Waiting for the first quotes"
    />
  );
}
