import type { LineChartPoint } from './line-chart';

export interface Scale {
  /** Horizontal position as a percentage from the left. */
  x: (value: number) => number;
  /** Vertical position as a percentage from the top. */
  y: (value: number) => number;
  xTicks: number[];
  yTicks: number[];
}

const xTickCount = 5;

/** Fits the points into a 100 by 100 box. Zero is always in view, and vertical ticks are round numbers. */
export function createScale(points: LineChartPoint[]): Scale {
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const yTicks = roundTicks(Math.min(0, ...ys), Math.max(0, ...ys));
  const [bottom, top] = [yTicks[0] ?? 0, yTicks.at(-1) ?? 1];

  return {
    x: (value) => ((value - left) / (right - left || 1)) * 100,
    y: (value) => ((top - value) / (top - bottom)) * 100,
    xTicks: Array.from({ length: xTickCount }, (_, index) => left + ((right - left) * index) / (xTickCount - 1)),
    yTicks,
  };
}

/** Returns three to six round values that cover the range. */
export function roundTicks(low: number, high: number): number[] {
  const rough = (high - low || 1) / 3;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = magnitude * ([1, 2, 2.5, 5, 10].find((multiple) => multiple * magnitude >= rough) ?? 10);
  const start = Math.floor(low / step);
  const end = Math.max(start + 1, Math.ceil(high / step));
  return Array.from({ length: end - start + 1 }, (_, index) => (start + index) * step);
}
