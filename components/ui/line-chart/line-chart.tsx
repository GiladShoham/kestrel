import { useId, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { tokens } from '@kestrel/ui/theme';
import styles from './line-chart.module.css';
import { createScale } from './scale';

export interface LineChartPoint {
  /** Position on the horizontal axis, such as a time in milliseconds. */
  x: number;
  y: number;
}

export interface LineChartProps {
  /** Describes the chart for screen readers. */
  label: string;
  /** Points ordered by `x`. */
  points: LineChartPoint[];
  formatX: (x: number) => string;
  formatY: (y: number) => string;
  /** Height of the plot in pixels. Defaults to 220. */
  height?: number;
  /** Shown while there are fewer than two points. */
  emptyText?: string;
}

/** Keeps the full stroke of a line that rests on zero in the upper colour, as a percentage of the height. */
const lineOverlap = 0.7;

/** A line around zero: teal above, rust below. Point at it, or use the arrow keys, to read values. */
export function LineChart({
  label,
  points,
  formatX,
  formatY,
  height = 220,
  emptyText = 'Waiting for data',
}: LineChartProps) {
  const clipId = useId();
  const [activeIndex, setActiveIndex] = useState<number>();
  const first = points[0];
  const last = points.at(-1);

  if (!first || !last || first === last) {
    return (
      <p className={styles.empty} style={{ height }}>
        {emptyText}
      </p>
    );
  }

  const { x, y, yTicks, xTicks } = createScale(points);
  const line = points.map((point) => `${x(point.x).toFixed(2)},${y(point.y).toFixed(2)}`).join(' L');
  const area = `M${x(first.x)},${y(0)} L${line} L${x(last.x)},${y(0)} Z`;
  const active = activeIndex === undefined ? undefined : points[Math.min(activeIndex, points.length - 1)];

  function pointAt(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const share = ((event.clientX - box.left) / box.width) * 100;
    const next = points.findIndex((point) => x(point.x) >= share);
    const index = next === -1 ? points.length - 1 : next;
    const before = points[index - 1];
    const isBeforeCloser = before && share - x(before.x) < x(points[index]!.x) - share;
    setActiveIndex(isBeforeCloser ? index - 1 : index);
  }

  function step(event: KeyboardEvent) {
    const change = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!change) return;
    event.preventDefault();
    const from = activeIndex ?? points.length - 1;
    setActiveIndex(Math.max(0, Math.min(points.length - 1, from + change)));
  }

  return (
    <div className={styles.chart}>
      <div
        className={styles.plot}
        style={{ height }}
        role="img"
        aria-label={`${label}. Latest: ${formatY(last.y)}`}
        tabIndex={0}
        onPointerMove={pointAt}
        onPointerLeave={() => setActiveIndex(undefined)}
        onKeyDown={step}
        onBlur={() => setActiveIndex(undefined)}
      >
        <svg className={styles.canvas} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <clipPath id={`${clipId}up`}>
            <rect x="0" y="0" width="100" height={y(0) + lineOverlap} />
          </clipPath>
          <clipPath id={`${clipId}down`}>
            <rect x="0" y={y(0) + lineOverlap} width="100" height={100 - y(0)} />
          </clipPath>
          {yTicks.map((tick) => (
            <line key={tick} x1="0" x2="100" y1={y(tick)} y2={y(tick)} className={tick === 0 ? styles.zero : styles.grid} />
          ))}
          {(['up', 'down'] as const).map((side) => (
            <g key={side} clipPath={`url(#${clipId}${side})`}>
              <path d={area} fill={tokens[side]} className={styles.area} />
              <path d={`M${line}`} stroke={tokens[side]} className={styles.line} />
            </g>
          ))}
        </svg>
        {yTicks.map((tick) => (
          <span key={tick} className={styles.yLabel} style={{ top: `${y(tick)}%` }}>
            {formatY(tick)}
          </span>
        ))}
        {active && (
          <>
            <span className={styles.crosshair} style={{ left: `${x(active.x)}%` }} />
            <span
              className={styles.dot}
              style={{
                left: `${x(active.x)}%`,
                top: `${y(active.y)}%`,
                background: active.y < 0 ? tokens.down : tokens.up,
              }}
            />
            <span
              className={`${styles.tooltip} ${x(active.x) > 70 ? styles.before : ''}`}
              style={{ left: `${x(active.x)}%` }}
              role="status"
            >
              <strong>{formatY(active.y)}</strong> {formatX(active.x)}
            </span>
          </>
        )}
      </div>
      <div className={styles.xAxis} aria-hidden="true">
        {xTicks.map((tick) => (
          <span key={tick}>{formatX(tick)}</span>
        ))}
      </div>
    </div>
  );
}
