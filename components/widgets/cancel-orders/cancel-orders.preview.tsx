import '@kestrel/ui/theme';
import type { Order } from '@kestrel/contracts/orders';
import { CancelOrders } from './index';

const order: Order = {
  id: '1',
  symbol: 'DUNE',
  side: 'buy',
  type: 'limit',
  limitPrice: 70.9,
  quantity: 400,
  filledQuantity: 0,
  status: 'open',
  fills: [],
  placedBy: 'maya',
  placedAt: '2026-03-04T14:32:05Z',
};

export function TwoWorking() {
  return (
    <div style={{ minHeight: 280, padding: 16 }}>
      <CancelOrders orders={[order, { ...order, id: '2', symbol: 'MOSS', side: 'sell' }]} onConfirm={() => {}} />
    </div>
  );
}

export function NothingToCancel() {
  return (
    <div style={{ padding: 16 }}>
      <CancelOrders orders={[]} onConfirm={() => {}} />
    </div>
  );
}
