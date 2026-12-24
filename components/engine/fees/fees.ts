import type { OrderSide } from '@kestrel/contracts/orders';
import { roundToCents } from '@kestrel/lib/money';

export interface FeeInput {
  side: OrderSide;
  /** Shares traded. */
  quantity: number;
  /** Price per share in dollars. */
  price: number;
}

const commissionPerShare = 0.0035;
const minimumCommission = 0.35;
/** The broker never charges more than 1% of the trade. */
const maximumCommissionRate = 0.01;
/** The exchange charges sellers only. */
const sellFeeRate = 0.0000278;

/** Returns the dollars a trade costs in commission and exchange fees, rounded to cents. */
export function estimateFee({ side, quantity, price }: FeeInput): number {
  const notional = quantity * price;
  const commission = Math.min(
    Math.max(quantity * commissionPerShare, minimumCommission),
    notional * maximumCommissionRate,
  );
  const exchangeFee = side === 'sell' ? notional * sellFeeRate : 0;
  return roundToCents(commission + exchangeFee);
}
