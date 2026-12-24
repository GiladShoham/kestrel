import { isWorking, type Order } from '@kestrel/contracts/orders';
import { createTable } from '@kestrel/data/in-memory-db';

/** Every order of the session. */
export interface OrdersStore {
  /** All orders, newest first. */
  list(): Order[];
  /** Orders that can still trade, oldest first. */
  listWorking(): Order[];
  get(id: string): Order | undefined;
  /** Inserts an order, or replaces the one with the same id. */
  save(order: Order): Order;
}

/** Creates the store, empty unless given orders to start with. */
export function createOrdersStore(seed: Order[] = []): OrdersStore {
  const table = createTable<Order>({ keyOf: (order) => order.id, seed });

  return {
    list: () => table.all().sort((a, b) => b.placedAt.localeCompare(a.placedAt)),
    listWorking: () => table.all().filter(isWorking),
    get: table.get,
    save: table.put,
  };
}
