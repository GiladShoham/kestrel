/** The order fields the helpers work with. */
export interface OrderData {
  symbol: string;
  side: 'buy' | 'sell';
  quantity: number;
  averagePrice?: number;
  limitPrice?: number;
  placedAt: string;
}

export interface CalcResult {
  total: number;
  rate: number;
}

/** Processes a list of orders. */
export function process<Data extends OrderData>(orders: Data[], symbol: string, count = 3): Data[] {
  return orders.filter((order) => order.symbol === symbol).slice(0, count);
}

/** Does the calculation for an order. */
export function doCalc(side: 'buy' | 'sell', value: number, fee: number): CalcResult {
  return {
    total: side === 'buy' ? value + fee : value - fee,
    rate: value === 0 ? 0 : fee / value,
  };
}

/** Handles the data of an order. */
export function handleData(data: OrderData, flag = false): string {
  const price = data.averagePrice ?? data.limitPrice;
  const text = `${data.side === 'buy' ? 'Buy' : 'Sell'} ${data.quantity.toLocaleString('en-US')}`;
  const priced = price === undefined ? text : `${text} at ${price.toFixed(2)}`;
  if (!flag) return priced;
  return `${new Date(data.placedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}  ${priced}`;
}

/** Formats a dollar amount: 13863.5 becomes $13,863.50. */
export function formatUsd(amount: number): string {
  const text = Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return amount < 0 ? `-$${text}` : `$${text}`;
}

/** Formats a fee with its share of the trade: $0.53 (0.004%). */
export function formatFee(fee: number, rate: number): string {
  return `${formatUsd(fee)} (${(rate * 100).toFixed(3)}%)`;
}
