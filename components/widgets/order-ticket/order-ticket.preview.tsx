import '@kestrel/ui/theme';
import { useState } from 'react';
import type { Quote } from '@kestrel/contracts/market-data';
import type { Order, OrderDraft } from '@kestrel/contracts/orders';
import { OrderTicket, type OrderTicketProps } from './index';

const quotes: Quote[] = [
  {
    symbol: 'ORCA',
    name: 'Orca Robotics',
    bid: 183.46,
    ask: 183.5,
    bidSize: 400,
    askSize: 700,
    last: 183.48,
    previousClose: 182.4,
    change: 0.0059,
    volume: 1_200_000,
    at: '2026-03-04T14:32:00Z',
  },
];
const buy: OrderDraft = { symbol: 'ORCA', side: 'buy', type: 'market', quantity: 100 };

function Ticket({ start = buy, ...props }: Partial<OrderTicketProps> & { start?: OrderDraft }) {
  const [draft, setDraft] = useState(start);
  return (
    <div style={{ width: 300, padding: 16 }}>
      <OrderTicket
        quotes={quotes}
        draft={draft}
        onDraftChange={setDraft}
        estimate={{ price: 183.5, notional: draft.quantity * 183.5, fee: Math.max(0.35, draft.quantity * 0.0035) }}
        onSubmit={() => {}}
        {...props}
      />
    </div>
  );
}

export function MarketBuy() {
  return <Ticket />;
}

export function LimitSell() {
  return <Ticket start={{ ...buy, side: 'sell', type: 'limit', quantity: 250, limitPrice: 185 }} />;
}

export function Rejected() {
  const lastOrder: Order = {
    ...buy,
    id: 'ord-1',
    status: 'rejected',
    filledQuantity: 0,
    fills: [],
    placedBy: 'maya',
    placedAt: '2026-03-04T14:32:00Z',
    rejectReason: 'Order value would be $183,500, over the $150,000 limit',
  };
  return <Ticket start={{ ...buy, quantity: 1000 }} lastOrder={lastOrder} />;
}

export function Blocked() {
  return <Ticket blockedReason="The kill switch is on" />;
}
