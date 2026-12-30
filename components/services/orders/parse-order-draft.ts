import type { OrderDraft } from '@kestrel/contracts/orders';
import { HTTPException } from 'hono/http-exception';

/** Reads a draft from a request body or query. Throws a 400 that says what to fix. */
export function parseOrderDraft(input: Partial<Record<keyof OrderDraft, unknown>>): OrderDraft {
  const { symbol, side, type, strategyId, venue } = input;
  const quantity = Number(input.quantity);

  if (typeof symbol !== 'string' || symbol === '') throw invalid('Choose an instrument');
  if (side !== 'buy' && side !== 'sell') throw invalid('Side must be buy or sell');
  if (type !== 'market' && type !== 'limit') throw invalid('Type must be market or limit');
  if (venue !== undefined && venue !== 'exchange' && venue !== 'dark-pool') {
    throw invalid('Venue must be exchange or dark-pool');
  }
  if (!Number.isInteger(quantity) || quantity <= 0) throw invalid('Quantity must be a whole number above zero');

  const draft: OrderDraft = { symbol, side, type, quantity };
  if (venue) draft.venue = venue;
  if (typeof strategyId === 'string') draft.strategyId = strategyId;
  if (type === 'limit') {
    draft.limitPrice = Number(input.limitPrice);
    if (!(draft.limitPrice > 0)) throw invalid('A limit order needs a price above zero');
  }
  return draft;
}

function invalid(message: string): HTTPException {
  return new HTTPException(400, { message });
}
