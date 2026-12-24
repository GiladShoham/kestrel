export interface TableOptions<Row> {
  /** Returns the unique key of a row. */
  keyOf: (row: Row) => string;
  /** Rows the table starts with. */
  seed?: Row[];
}

/** Rows held in memory, in the order they were first written. */
export interface Table<Row> {
  all(): Row[];
  get(key: string): Row | undefined;
  /** Inserts a row, or replaces the one with the same key. Returns the stored row. */
  put(row: Row): Row;
}

/** Creates a table. Rows are copied on the way in and out, so callers cannot change stored data by accident. */
export function createTable<Row>({ keyOf, seed = [] }: TableOptions<Row>): Table<Row> {
  const rows = new Map(seed.map((row) => [keyOf(row), structuredClone(row)]));

  return {
    all: () => [...rows.values()].map((row) => structuredClone(row)),
    get: (key) => structuredClone(rows.get(key)),
    put(row) {
      rows.set(keyOf(row), structuredClone(row));
      return row;
    },
  };
}
