import type { OrderSide, Venue } from '@kestrel/contracts/orders';
import { roundToCents } from '@kestrel/lib/money';

export interface FeeInput {
  side: OrderSide;
  /** Shares traded. */
  quantity: number;
  /** Value of the trade in dollars: quantity times price. */
  notional: number;
  venue: Venue;
}

interface FeeSchedule {
  commissionPerShare: number;
  /** Charged to sellers only, as a share of the trade. */
  sellFeeRate: number;
}

const schedules: Record<Venue, FeeSchedule> = {
  exchange: { commissionPerShare: 0.0035, sellFeeRate: 0.0000278 },
  'dark-pool': { commissionPerShare: 0.001, sellFeeRate: 0 },
};

const minimumCommission = 0.35;
/** The broker never charges more than 1% of the trade. */
const maximumCommissionRate = 0.01;

/** Returns the dollars a trade costs in commission and exchange fees at a venue, rounded to cents. */
export function estimateFee({ side, quantity, notional, venue }: FeeInput): number {
  const { commissionPerShare, sellFeeRate } = schedules[venue];
  const commission = Math.min(
    Math.max(quantity * commissionPerShare, minimumCommission),
    notional * maximumCommissionRate,
  );
  return roundToCents(commission + (side === 'sell' ? notional * sellFeeRate : 0));
}
