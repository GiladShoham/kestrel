/** Arithmetic mean. Returns 0 for an empty series. */
export function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/** Population standard deviation. Returns 0 for an empty series. */
export function standardDeviation(values: number[]): number {
  const average = mean(values);
  return Math.sqrt(mean(values.map((value) => (value - average) ** 2)));
}

/** Mean of the last `period` values, or undefined when the series is shorter than that. */
export function simpleMovingAverage(values: number[], period: number): number | undefined {
  return values.length < period ? undefined : mean(values.slice(-period));
}

/** Distance of the last value from the mean of the series, in standard deviations. */
export function zScore(values: number[]): number {
  const deviation = standardDeviation(values);
  const last = values.at(-1);
  return last === undefined || deviation === 0 ? 0 : (last - mean(values)) / deviation;
}
