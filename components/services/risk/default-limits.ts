import type { RiskLimit } from '@kestrel/contracts/risk';

/** Limits in force when the service starts. */
export const defaultLimits: RiskLimit[] = [
  { id: 'order-value', label: 'Order value', maximum: 150_000 },
  { id: 'position-value', label: 'Position value', maximum: 200_000 },
  { id: 'gross-exposure', label: 'Gross exposure', maximum: 500_000 },
  { id: 'daily-loss', label: 'Daily loss', maximum: 10_000 },
];
