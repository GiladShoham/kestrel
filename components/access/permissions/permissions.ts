import type { Role, User } from '@kestrel/contracts/identity';

/** Everything on the desk that needs a permission. Reading does not. */
export type Action =
  | 'order:place'
  | 'order:cancel'
  | 'strategy:control'
  | 'strategy:create'
  | 'backtest:run'
  | 'kill-switch:trip'
  | 'kill-switch:reset'
  | 'risk:edit-limits'
  | 'events:deliver';

const trading: Action[] = [
  'order:place',
  'order:cancel',
  'strategy:control',
  'strategy:create',
  'backtest:run',
  'kill-switch:trip',
];
const riskControl: Action[] = ['kill-switch:trip', 'kill-switch:reset', 'risk:edit-limits', 'backtest:run'];

const allowed: Record<Role, ReadonlySet<Action>> = {
  viewer: new Set(),
  trader: new Set(trading),
  'risk-manager': new Set(riskControl),
  admin: new Set([...trading, ...riskControl, 'events:deliver']),
};

/** Thrown when a user tries something their role does not allow. Maps to HTTP 403. */
export class PermissionError extends Error {
  readonly status = 403;

  constructor(user: User, action: Action) {
    super(`${user.name} (${user.role}) is not allowed to do this: ${action}`);
    this.name = 'PermissionError';
  }
}

/** Tells whether a user may do something. Use it to disable controls. */
export function can(user: User, action: Action): boolean {
  return allowed[user.role].has(action);
}

/** Throws a `PermissionError` unless the user may do something. Every endpoint that changes state calls it. */
export function assertCan(user: User, action: Action): void {
  if (!can(user, action)) throw new PermissionError(user, action);
}
