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
/** Free space above and below the line, as a share of its range. */
const padding = 0.06;

/** Fits the points into a 100 by 100 box. Zero is always in view, and vertical ticks are round numbers. */
export function createScale(points: LineChartPoint[]): Scale {
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [low, high] = [Math.min(0, ...ys), Math.max(0, ...ys)];
  const room = (high - low || 1) * padding;
  const [bottom, top] = [low - room, high + room];

  return {
    x: (value) => ((value - left) / (right - left || 1)) * 100,
    y: (value) => ((top - value) / (top - bottom)) * 100,
    xTicks: Array.from({ length: xTickCount }, (_, index) => left + ((right - left) * index) / (xTickCount - 1)),
    yTicks: roundTicks(bottom, top),
  };
}

/** Returns the round values inside a range, about four of them. */
export function roundTicks(low: number, high: number): number[] {
  const rough = (high - low) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = magnitude * ([1, 2, 5, 10].find((multiple) => multiple * magnitude >= rough) ?? 10);
  const first = Math.ceil(low / step);
  const last = Math.floor(high / step);
  // Adding zero turns -0 into 0.
  return Array.from({ length: last - first + 1 }, (_, index) => (first + index) * step + 0);
}
