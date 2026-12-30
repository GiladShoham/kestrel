/** Which column a table is sorted by, and which way. */
export interface DataTableSort {
  /** The `id` of a column that has `sortBy`. */
  columnId: string;
  direction: 'ascending' | 'descending';
}

/**
 * Cycles a column through descending, ascending and the default sort.
 * The column of the default sort only switches direction, because it is where the cycle ends.
 */
export function nextSort(
  current: DataTableSort | undefined,
  columnId: string,
  defaultSort?: DataTableSort,
): DataTableSort | undefined {
  if (current?.columnId !== columnId) return { columnId, direction: 'descending' };
  if (current.direction === 'descending') return { columnId, direction: 'ascending' };
  return defaultSort?.columnId === columnId ? { columnId, direction: 'descending' } : defaultSort;
}

/** Returns the rows in order, or as they came when there is nothing to sort by. */
export function sortRows<Row>(
  rows: Row[],
  sortBy?: (row: Row) => string | number,
  direction: DataTableSort['direction'] = 'ascending',
): Row[] {
  if (!sortBy) return rows;
  const factor = direction === 'ascending' ? 1 : -1;
  return rows.toSorted((a, b) => {
    const [left, right] = [sortBy(a), sortBy(b)];
    return left === right ? 0 : left < right ? -factor : factor;
  });
}
