import type { Quote } from '@kestrel/contracts/market-data';
import type { Order } from '@kestrel/contracts/orders';

export interface Match {
  quantity: number;
  price: number;
}

type MatchableOrder = Pick<Order, 'side' | 'type' | 'quantity' | 'limitPrice' | 'filledQuantity'>;

/**
 * Returns what an order would trade against the current quote, or null when the price is out of reach.
 * Never trades more than the size shown on the quote.
 */
export function matchOrder(order: MatchableOrder, quote: Quote): Match | null {
  const isBuy = order.side === 'buy';
  const price = isBuy ? quote.ask : quote.bid;
  const available = isBuy ? quote.askSize : quote.bidSize;
  const quantity = Math.min(order.quantity - order.filledQuantity, available);

  if (quantity <= 0 || !isWithinLimit(order, price)) return null;
  return { quantity, price };
}

function isWithinLimit({ side, type, limitPrice }: MatchableOrder, price: number): boolean {
  if (type === 'market') return true;
  if (limitPrice === undefined) return false;
  return side === 'buy' ? price <= limitPrice : price >= limitPrice;
}
