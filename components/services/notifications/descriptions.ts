import type { ActivityEntry, DomainEvents } from '@kestrel/contracts/events';
import type { Order } from '@kestrel/contracts/orders';
import type { LimitUsageLevel } from '@kestrel/contracts/risk';
import { formatMoney, formatPrice, formatQuantity } from '@kestrel/lib/money';

/** Puts the payload of one topic into words. */
export type Description<Topic extends keyof DomainEvents> = (
  payload: DomainEvents[Topic],
) => Pick<ActivityEntry, 'severity' | 'title' | 'detail'>;

export const descriptions: { [Topic in keyof DomainEvents]: Description<Topic> } = {
  'order.placed': (order) => ({ severity: 'info', title: `Order placed: ${order.symbol}`, detail: inWords(order) }),

  'order.filled': ({ order, fill }) => ({
    severity: 'info',
    title: `${fill.side === 'buy' ? 'Bought' : 'Sold'} ${formatQuantity(fill.quantity)} ${fill.symbol}`,
    detail: `At ${formatPrice(fill.price)}, ${order.status === 'filled' ? 'order complete' : 'more to fill'}`,
  }),

  'order.cancelled': (order) => ({
    severity: 'info',
    title: `Order cancelled: ${order.symbol}`,
    detail: inWords(order),
  }),

  'order.rejected': (order) => ({
    severity: 'warning',
    title: `Order rejected: ${order.symbol}`,
    detail: order.rejectReason ?? inWords(order),
  }),

  'strategy.status-changed': ({ strategy, changedBy }) => ({
    severity: 'info',
    title: `${strategy.name} is ${strategy.status}`,
    detail: `Changed by ${changedBy}`,
  }),

  'risk.kill-switch-changed': ({ engaged, reason, changedBy }) => ({
    severity: engaged ? 'critical' : 'warning',
    title: engaged ? 'Trading stopped' : 'Trading allowed again',
    detail: `${changedBy}: ${reason}`,
  }),

  'risk.limit-breached': ({ limit, used }) => ({
    severity: 'critical',
    title: `${limit.label} limit breached`,
    detail: `${formatMoney(used)} used of ${formatMoney(limit.maximum)}`,
  }),

  'risk.limit-usage-changed': ({ limit, used, level }) => ({
    ...describeLevel(limit.label, level),
    detail: `${formatMoney(used)} used of ${formatMoney(limit.maximum)}`,
  }),
};

function inWords({ side, quantity, symbol, limitPrice }: Order): string {
  const price = limitPrice === undefined ? 'at market' : `at ${formatPrice(limitPrice)}`;
  return `${side === 'buy' ? 'Buy' : 'Sell'} ${formatQuantity(quantity)} ${symbol} ${price}`;
}

function describeLevel(label: string, level: LimitUsageLevel): Pick<ActivityEntry, 'severity' | 'title'> {
  switch (level) {
    case 'ok':
      return { severity: 'info', title: `${label} is back to normal` };
    case 'warning':
      return { severity: 'warning', title: `${label} is near its limit` };
    case 'breached':
      return { severity: 'critical', title: `${label} limit breached` };
  }
}
