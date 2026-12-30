export type OrderSide = 'buy' | 'sell';

export type OrderType = 'market' | 'limit';

/** Where an order trades. A dark pool charges less commission and no exchange fee. */
export type Venue = 'exchange' | 'dark-pool';

/** Venue of an order that does not name one. */
export const defaultVenue: Venue = 'exchange';

export type OrderStatus = 'open' | 'partially-filled' | 'filled' | 'cancelled' | 'rejected';

/** What a person or a strategy asks for, before the desk accepts it. */
export interface OrderDraft {
  symbol: string;
  side: OrderSide;
  type: OrderType;
  /** Whole shares, always positive. The side carries the direction. */
  quantity: number;
  /** Required for limit orders, ignored for market orders. */
  limitPrice?: number;
  /** Defaults to the exchange. */
  venue?: Venue;
  /** Set when a strategy sent the order, absent for manual orders. */
  strategyId?: string;
}

/** One execution against an order. An order can have several. */
export interface Fill {
  id: string;
  orderId: string;
  symbol: string;
  side: OrderSide;
  quantity: number;
  price: number;
  /** Commission and exchange fees in dollars. */
  fee: number;
  /** ISO 8601 timestamp. */
  at: string;
  strategyId?: string;
}

/** An order as the orders service keeps it. */
export interface Order extends OrderDraft {
  id: string;
  status: OrderStatus;
  filledQuantity: number;
  /** Volume weighted price of the fills so far. */
  averagePrice?: number;
  fills: Fill[];
  /** Id of the user or service that placed the order. */
  placedBy: string;
  /** ISO 8601 timestamp. */
  placedAt: string;
  /** Why a rejected order was turned down. */
  rejectReason?: string;
}

/** Expected cost of a draft at the current quote. */
export interface OrderEstimate {
  /** Price the order would trade at now. */
  price: number;
  /** Quantity times price, without fees. */
  notional: number;
  fee: number;
}

/** True while the order can still trade or be cancelled. */
export function isWorking(order: Pick<Order, 'status'>): boolean {
  return order.status === 'open' || order.status === 'partially-filled';
}
