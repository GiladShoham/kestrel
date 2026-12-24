import type { OrderDraft } from '@kestrel/contracts/orders';
import type { LimitUsage } from '@kestrel/contracts/risk';

/** Strategies stop adding exposure above this share of the gross exposure limit. The last part is for people. */
const exposureCeiling = 0.9;

/** Tells whether the desk is too close to its gross exposure limit for strategies to add to it. */
export function isNearExposureLimit(usage: LimitUsage[]): boolean {
  const exposure = usage.find(({ limit }) => limit.id === 'gross-exposure');
  return exposure !== undefined && exposure.utilisation > exposureCeiling;
}

/** Trims an order to the part that closes the held position, or returns null when it closes nothing. */
export function keepReducingPart(draft: OrderDraft, heldQuantity: number): OrderDraft | null {
  const closable = draft.side === 'sell' ? heldQuantity : -heldQuantity;
  const quantity = Math.min(draft.quantity, closable);
  return quantity > 0 ? { ...draft, quantity } : null;
}
