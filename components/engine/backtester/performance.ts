import { mean, standardDeviation } from '@kestrel/lib/indicators';

const tradingDaysPerYear = 252;

/** Largest fall from a peak of cumulative profit, in dollars. */
export function maxDrawdown(profits: number[]): number {
  let peak = 0;
  let worst = 0;
  for (const profit of profits) {
    peak = Math.max(peak, profit);
    worst = Math.max(worst, peak - profit);
  }
  return worst;
}

/** Annualised Sharpe ratio of daily profit. Capital is constant, so it cancels out. */
export function sharpeRatio(profits: number[]): number {
  const daily = profits.slice(1).map((profit, index) => profit - (profits[index] ?? 0));
  const deviation = standardDeviation(daily);
  return deviation === 0 ? 0 : (mean(daily) / deviation) * Math.sqrt(tradingDaysPerYear);
}
