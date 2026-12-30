import type { OrderFilledEvent } from '@kestrel/contracts/events';
import type { Quote } from '@kestrel/contracts/market-data';
import { defaultVenue, type Fill, type Order } from '@kestrel/contracts/orders';
import { estimateFee } from '@kestrel/engine/fees';
import { matchOrder } from '@kestrel/engine/order-matcher';

/** Trades an order against a quote. Returns the new fill and the updated order, or null when nothing trades. */
export function fillOrder(order: Order, quote: Quote): OrderFilledEvent | null {
  const match = matchOrder(order, quote);
  if (!match) return null;

  const fill: Fill = {
    ...match,
    id: `${order.id}-${order.fills.length + 1}`,
    orderId: order.id,
    symbol: order.symbol,
    side: order.side,
    strategyId: order.strategyId,
    fee: estimateFee({
      side: order.side,
      quantity: match.quantity,
      notional: match.quantity * match.price,
      venue: order.venue ?? defaultVenue,
    }),
    at: new Date().toISOString(),
  };
  const filledQuantity = order.filledQuantity + fill.quantity;
  const cost = (order.averagePrice ?? 0) * order.filledQuantity + fill.price * fill.quantity;

  return {
    fill,
    order: {
      ...order,
      status: filledQuantity === order.quantity ? 'filled' : 'partially-filled',
      filledQuantity,
      averagePrice: cost / filledQuantity,
      fills: [...order.fills, fill],
    },
  };
}
