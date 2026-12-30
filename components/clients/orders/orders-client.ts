import type { Order, OrderDraft, OrderEstimate } from '@kestrel/contracts/orders';
import { createHttpClient, type ClientOptions } from '@kestrel/lib/http-client';

export interface OrdersClient {
  /** Orders of the session, newest first. */
  list(): Promise<Order[]>;
  /** Places an order. Check the status of the result: an order that breaks a risk limit comes back `rejected`. */
  place(draft: OrderDraft): Promise<Order>;
  cancel(orderId: string): Promise<Order>;
  /** Cancels every working order, or only those in one instrument. Returns the cancelled orders. */
  cancelAll(symbol?: string): Promise<Order[]>;
  /** Price and fee a draft would get now. Places nothing. */
  estimate(draft: OrderDraft): Promise<OrderEstimate>;
}

/** Creates a client for the orders service. */
export function createOrdersClient(options: ClientOptions): OrdersClient {
  const http = createHttpClient(options);
  return {
    list: () => http.get('/'),
    place: (draft) => http.post('/', draft),
    cancel: (orderId) => http.post(`/${orderId}/cancel`),
    cancelAll: (symbol) => http.post('/bulk/cancel-all', { symbol }),
    estimate: (draft) => http.get('/estimate', { ...draft }),
  };
}
