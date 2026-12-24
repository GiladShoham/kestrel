import type { Order } from '@kestrel/contracts/orders';
import { formatPrice, formatQuantity } from '@kestrel/lib/money';
import { Badge, type BadgeTone } from '@kestrel/ui/badge';
import styles from './order-ticket.module.css';

interface TicketResultProps {
  blockedReason?: string;
  error?: string;
  order?: Order;
}

/** One line under the ticket: why it is blocked, what went wrong, or how the last order went. */
export function TicketResult({ blockedReason, error, order }: TicketResultProps) {
  const message = describe({ blockedReason, error, order });
  return (
    <div className={styles.result} role="status">
      {message && <Badge tone={message.tone}>{message.text}</Badge>}
    </div>
  );
}

function describe({ blockedReason, error, order }: TicketResultProps): { tone: BadgeTone; text: string } | undefined {
  if (blockedReason) return { tone: 'warning', text: blockedReason };
  if (error) return { tone: 'negative', text: error };
  if (!order) return undefined;
  if (order.status === 'rejected') return { tone: 'negative', text: `Rejected: ${order.rejectReason}` };

  const what = `${order.side === 'buy' ? 'Bought' : 'Sold'} ${formatQuantity(order.filledQuantity)} ${order.symbol}`;
  if (order.averagePrice === undefined) return { tone: 'active', text: `Order for ${order.symbol} is working` };
  if (order.status === 'filled') return { tone: 'positive', text: `${what} at ${formatPrice(order.averagePrice)}` };
  return { tone: 'active', text: `${what} so far, the rest is working` };
}
