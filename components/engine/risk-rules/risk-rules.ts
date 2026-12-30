import type { OrderDraft } from '@kestrel/contracts/orders';
import type { MarkedPosition, PortfolioSummary } from '@kestrel/contracts/portfolio';
import type {
  KillSwitchState,
  LimitUsage,
  LimitUsageLevel,
  RiskCheck,
  RiskLimit,
  RiskLimitId,
  RiskViolation,
} from '@kestrel/contracts/risk';
import { formatMoney } from '@kestrel/lib/money';

/** The state an order is judged against. */
export interface DeskRisk {
  killSwitch: KillSwitchState;
  limits: RiskLimit[];
  portfolio: PortfolioSummary;
}

/** Percentages of a limit where its level changes. */
const warningUtilisation = 80;
const breachedUtilisation = 100;

/**
 * Checks an order against the kill switch and every limit, as if it had filled at `price`.
 * An order that only reduces a position passes the exposure and loss limits, so the desk can always get out.
 */
export function checkOrder(draft: OrderDraft, price: number, { killSwitch, limits, portfolio }: DeskRisk): RiskCheck {
  if (killSwitch.engaged) {
    return refuse([{ rule: 'kill-switch', message: 'The kill switch is on' }]);
  }

  const orderValue = draft.quantity * price;
  const current = netValue(portfolio.positions, draft.symbol);
  const projected = current + (draft.side === 'buy' ? orderValue : -orderValue);
  const isReducing = Math.abs(projected) < Math.abs(current);

  const exposure: Partial<Record<RiskLimitId, number>> = isReducing
    ? {}
    : {
        'position-value': Math.abs(projected),
        'gross-exposure': portfolio.grossExposure - Math.abs(current) + Math.abs(projected),
        'daily-loss': lossOf(portfolio),
      };
  const values: Partial<Record<RiskLimitId, number>> = { 'order-value': orderValue, ...exposure };

  return refuse(
    limits.flatMap(({ id, label, maximum }) => {
      const value = values[id] ?? 0;
      return value > maximum
        ? [{ rule: id, message: `${label} would be ${formatMoney(value)}, over the ${formatMoney(maximum)} limit` }]
        : [];
    }),
  );
}

/** Measures how much of each limit the desk is using, in percent. `largestOrder` is the biggest order value seen today. */
export function measureUsage(limits: RiskLimit[], portfolio: PortfolioSummary, largestOrder: number): LimitUsage[] {
  const symbols = new Set(portfolio.positions.map((position) => position.symbol));
  const used: Record<RiskLimitId, number> = {
    'order-value': largestOrder,
    'position-value': Math.max(0, ...[...symbols].map((symbol) => Math.abs(netValue(portfolio.positions, symbol)))),
    'gross-exposure': portfolio.grossExposure,
    'daily-loss': lossOf(portfolio),
  };

  return limits.map((limit) => {
    const utilisation = (used[limit.id] / limit.maximum) * 100;
    return { limit, used: used[limit.id], utilisation, level: levelOf(utilisation) };
  });
}

function refuse(violations: RiskViolation[]): RiskCheck {
  return { allowed: violations.length === 0, violations };
}

function netValue(positions: MarkedPosition[], symbol: string): number {
  return positions
    .filter((position) => position.symbol === symbol)
    .reduce((total, position) => total + position.marketValue, 0);
}

function lossOf(portfolio: PortfolioSummary): number {
  return Math.max(0, -portfolio.dayPnl);
}

function levelOf(utilisation: number): LimitUsageLevel {
  if (utilisation >= breachedUtilisation) return 'breached';
  return utilisation >= warningUtilisation ? 'warning' : 'ok';
}
