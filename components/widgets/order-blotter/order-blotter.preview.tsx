import '@kestrel/ui/theme';
import type { Order } from '@kestrel/contracts/orders';
import { OrderBlotter } from './index';

const base: Order = {
  id: '1',
  symbol: 'ORCA',
  side: 'buy',
  type: 'market',
  quantity: 300,
  filledQuantity: 300,
  averagePrice: 183.5,
  status: 'filled',
  fills: [],
  placedBy: 'maya',
  placedAt: '2026-03-04T14:32:05Z',
};
const orders: Order[] = [
  { ...base, id: '5', symbol: 'DUNE', type: 'limit', limitPrice: 70.9, filledQuantity: 0, averagePrice: undefined, status: 'open' },
  { ...base, id: '4', symbol: 'TARN', side: 'sell', quantity: 1200, filledQuantity: 700, averagePrice: 60.52, status: 'partially-filled', strategyId: 'tarn-fade' },
  { ...base, id: '3' },
  { ...base, id: '2', symbol: 'BRDX', quantity: 500, filledQuantity: 0, averagePrice: undefined, status: 'rejected', rejectReason: 'Order value is over the limit' },
  { ...base, id: '1', symbol: 'NIMB', side: 'sell', filledQuantity: 0, averagePrice: undefined, status: 'cancelled' },
];

export function AllStatuses() {
  return <OrderBlotter orders={orders} strategyNames={{ 'tarn-fade': 'Tarn fade' }} onCancel={() => {}} />;
}

export function ReadOnly() {
  return <OrderBlotter orders={orders.slice(0, 2)} />;
}

export function Empty() {
  return <OrderBlotter orders={[]} />;
}
