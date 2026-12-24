import type { Fill, Order } from '@kestrel/contracts/orders';
import type { KillSwitchState, LimitUsage } from '@kestrel/contracts/risk';
import type { Strategy } from '@kestrel/contracts/strategies';

export interface OrderFilledEvent {
  order: Order;
  fill: Fill;
}

export interface StrategyStatusEvent {
  strategy: Strategy;
  /** Id of the user or service that changed the status. */
  changedBy: string;
}

/** Topic to payload map for every event that crosses a service boundary. */
export interface DomainEvents {
  'order.placed': Order;
  'order.filled': OrderFilledEvent;
  'order.cancelled': Order;
  'order.rejected': Order;
  'strategy.status-changed': StrategyStatusEvent;
  'risk.kill-switch-changed': KillSwitchState;
  'risk.limit-breached': LimitUsage;
  /** A limit moved between `ok`, `warning` and `breached`. */
  'risk.limit-usage-changed': LimitUsage;
}

export type ActivitySeverity = 'info' | 'warning' | 'critical';

/** An event in words, ready to show to the desk. */
export interface ActivityEntry {
  id: string;
  /** ISO 8601 timestamp. */
  at: string;
  severity: ActivitySeverity;
  title: string;
  detail: string;
}
