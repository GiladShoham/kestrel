import { useState, type ReactNode } from 'react';
import styles from './data-table.module.css';
import { nextSort, sortRows, type DataTableSort } from './sorting';

export interface DataTableColumn<Row> {
  id: string;
  header: string;
  /** What the cell shows. */
  cell: (row: Row) => ReactNode;
  /** Makes the column sortable by this value. */
  sortBy?: (row: Row) => string | number;
  /** Use `end` for numbers. Defaults to `start`. */
  align?: 'start' | 'end';
  /** Leaves the column out when the table has less than 620 pixels. */
  isOptional?: boolean;
}

export interface DataTableProps<Row> {
  /** Names the table for screen readers. */
  label: string;
  columns: DataTableColumn<Row>[];
  rows: Row[];
  getRowKey: (row: Row) => string;
  /** Shown instead of rows when there are none. */
  emptyText: string;
  /** Order the table opens with and goes back to. Without it rows keep the order they came in. */
  defaultSort?: DataTableSort;
  /** Makes rows selectable by click, or by Enter and Space. */
  onSelectRow?: (row: Row) => void;
  /** Key of the highlighted row. */
  selectedKey?: string;
  /** Scrolls the rows under a fixed header beyond this height in pixels. */
  maxHeight?: number;
}

/** A dense table with sorting, selection and a sticky header. */
export function DataTable<Row>({
  label,
  columns,
  rows,
  getRowKey,
  emptyText,
  defaultSort,
  onSelectRow,
  selectedKey,
  maxHeight,
}: DataTableProps<Row>) {
  const [sort, setSort] = useState(defaultSort);
  const sortBy = columns.find((column) => column.id === sort?.columnId)?.sortBy;
  const classOf = (column: DataTableColumn<Row>) =>
    `${column.align === 'end' ? styles.end : ''} ${column.isOptional ? styles.optional : ''}`;

  return (
    <div className={styles.container}>
      <div className={styles.scroller} style={{ maxHeight }}>
        <table className={styles.table} aria-label={label}>
          <thead>
            <tr>
              {columns.map((column) => {
                const direction = sort?.columnId === column.id ? sort.direction : undefined;
                return (
                  <th key={column.id} scope="col" aria-sort={direction} className={classOf(column)}>
                    {column.sortBy ? (
                      <button className={styles.sortButton} onClick={() => setSort(nextSort(sort, column.id, defaultSort))}>
                        {column.header}
                        <span aria-hidden="true">
                          {direction === undefined ? '' : direction === 'ascending' ? '\u2191' : '\u2193'}
                        </span>
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sortRows(rows, sortBy, sort?.direction).map((row) => {
              const key = getRowKey(row);
              return (
                <tr
                  key={key}
                  className={onSelectRow && styles.selectable}
                  aria-selected={onSelectRow && key === selectedKey}
                  tabIndex={onSelectRow && 0}
                  onClick={() => onSelectRow?.(row)}
                  onKeyDown={(event) => {
                    if (!onSelectRow || event.target !== event.currentTarget) return;
                    if (event.key !== 'Enter' && event.key !== ' ') return;
                    event.preventDefault();
                    onSelectRow(row);
                  }}
                >
                  {columns.map((column) => (
                    <td key={column.id} className={classOf(column)}>
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className={styles.empty}>{emptyText}</p>}
      </div>
    </div>
  );
}
