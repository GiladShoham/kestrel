import type { Order, OrderStatus } from '@kestrel/contracts/orders';
import { minutesBefore } from '@kestrel/lib/time';

interface SeedFill {
  quantity: number;
  price: number;
  fee: number;
}

type SeedOrder = Pick<Order, 'symbol' | 'side' | 'quantity' | 'limitPrice' | 'strategyId' | 'rejectReason'> & {
  minutesAgo: number;
  fills?: SeedFill[];
  status?: OrderStatus;
};

// Prices match what the simulated feed shows at the same minute, so replaying the fills gives a sensible P&L.
const morning: SeedOrder[] = [
  { minutesAgo: 210, symbol: 'ORCA', side: 'sell', quantity: 300, strategyId: 'orca-trend', fills: [{ quantity: 300, price: 183.77, fee: 2.58 }] },
  { minutesAgo: 190, symbol: 'VELA', side: 'sell', quantity: 500, strategyId: 'vela-fade', fills: [{ quantity: 500, price: 94.83, fee: 3.07 }] },
  { minutesAgo: 188, symbol: 'NIMB', side: 'buy', quantity: 150, limitPrice: 250.5, fills: [{ quantity: 150, price: 250.46, fee: 0.53 }] },
  { minutesAgo: 170, symbol: 'TARN', side: 'buy', quantity: 600, strategyId: 'tarn-fade', fills: [{ quantity: 600, price: 60.65, fee: 2.1 }] },
  { minutesAgo: 152, symbol: 'NIMB', side: 'sell', quantity: 150, limitPrice: 252.5, status: 'cancelled' },
  { minutesAgo: 150, symbol: 'BRDX', side: 'buy', quantity: 150, strategyId: 'index-drift', fills: [{ quantity: 150, price: 418.77, fee: 0.53 }] },
  { minutesAgo: 130, symbol: 'KORE', side: 'sell', quantity: 1000, fills: [{ quantity: 1000, price: 28.95, fee: 4.3 }] },
  { minutesAgo: 112, symbol: 'VELA', side: 'buy', quantity: 500, strategyId: 'vela-fade', fills: [{ quantity: 500, price: 92.85, fee: 1.75 }] },
  { minutesAgo: 110, symbol: 'ORCA', side: 'buy', quantity: 600, strategyId: 'orca-trend', fills: [{ quantity: 400, price: 180.5, fee: 1.4 }, { quantity: 200, price: 180.52, fee: 0.7 }] },
  { minutesAgo: 108, symbol: 'TARN', side: 'sell', quantity: 600, strategyId: 'tarn-fade', fills: [{ quantity: 600, price: 60.91, fee: 3.12 }] },
  { minutesAgo: 90, symbol: 'BRDX', side: 'buy', quantity: 500, status: 'rejected', rejectReason: 'Order value would be $210,510, over the $150,000 limit' },
  { minutesAgo: 70, symbol: 'HLYX', side: 'buy', quantity: 800, fills: [{ quantity: 500, price: 37.31, fee: 1.75 }, { quantity: 300, price: 37.33, fee: 1.05 }] },
  { minutesAgo: 46, symbol: 'DUNE', side: 'buy', quantity: 400, limitPrice: 70.9 },
  { minutesAgo: 31, symbol: 'MOSS', side: 'sell', quantity: 500, limitPrice: 53.9 },
  { minutesAgo: 20, symbol: 'TARN', side: 'buy', quantity: 600, strategyId: 'tarn-fade', fills: [{ quantity: 600, price: 60.13, fee: 2.1 }] },
  { minutesAgo: 10, symbol: 'VELA', side: 'buy', quantity: 500, strategyId: 'vela-fade', fills: [{ quantity: 500, price: 92.48, fee: 1.75 }] },
];

/** Returns a morning of trading that ended at `now`. Two limit orders are still working. */
export function seedOrders(now: Date): Order[] {
  return morning.map(({ minutesAgo, fills = [], status, ...seed }, index) => {
    const id = `ord-${1001 + index}`;
    const placedAt = minutesBefore(now, minutesAgo).toISOString();
    const filledQuantity = fills.reduce((sum, fill) => sum + fill.quantity, 0);
    const cost = fills.reduce((sum, fill) => sum + fill.quantity * fill.price, 0);

    return {
      ...seed,
      id,
      type: seed.limitPrice === undefined ? 'market' : 'limit',
      status: status ?? (filledQuantity > 0 ? 'filled' : 'open'),
      filledQuantity,
      averagePrice: filledQuantity > 0 ? cost / filledQuantity : undefined,
      placedBy: seed.strategyId ? 'strategies' : 'maya',
      placedAt,
      fills: fills.map((fill, part) => ({
        ...fill,
        id: `${id}-${part + 1}`,
        orderId: id,
        symbol: seed.symbol,
        side: seed.side,
        strategyId: seed.strategyId,
        at: placedAt,
      })),
    };
  });
}
