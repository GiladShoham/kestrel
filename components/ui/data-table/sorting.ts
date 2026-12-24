export interface Sort {
  columnId: string;
  direction: 'ascending' | 'descending';
}

/** Cycles a column through descending, ascending and unsorted. */
export function nextSort(current: Sort | undefined, columnId: string): Sort | undefined {
  if (current?.columnId !== columnId) return { columnId, direction: 'descending' };
  return current.direction === 'descending' ? { columnId, direction: 'ascending' } : undefined;
}

/** Returns the rows in order, or as they came when there is nothing to sort by. */
export function sortRows<Row>(
  rows: Row[],
  sortBy?: (row: Row) => string | number,
  direction: Sort['direction'] = 'ascending',
): Row[] {
  if (!sortBy) return rows;
  const factor = direction === 'ascending' ? 1 : -1;
  return rows.toSorted((a, b) => {
    const [left, right] = [sortBy(a), sortBy(b)];
    return left === right ? 0 : left < right ? -factor : factor;
  });
}
