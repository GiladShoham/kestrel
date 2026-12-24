import type { Position } from '@kestrel/contracts/portfolio';
import { createTable } from '@kestrel/data/in-memory-db';

/** One position per book and symbol. */
export interface PositionsStore {
  list(): Position[];
  get(book: string, symbol: string): Position | undefined;
  /** Inserts a position, or replaces the one with the same book and symbol. */
  save(position: Position): Position;
}

/** Creates an empty store. Positions are built up from fills. */
export function createPositionsStore(): PositionsStore {
  const table = createTable<Position>({ keyOf: ({ book, symbol }) => keyOf(book, symbol) });

  return {
    list: table.all,
    get: (book, symbol) => table.get(keyOf(book, symbol)),
    save: table.put,
  };
}

function keyOf(book: string, symbol: string): string {
  return `${book}/${symbol}`;
}
