import { tokens } from '@kestrel/ui/theme';
import styles from './sparkline.module.css';

export interface SparklineProps {
  /** Values from oldest to newest. */
  values: number[];
  /** Describes the line for screen readers. */
  label: string;
  /** Draws a reference line, and colours the line by whether it ends above or below it. */
  baseline?: number;
  /** Height in pixels. The width follows the container. Defaults to 24. */
  height?: number;
}

/** A small line without axes, for showing the shape of a series next to its number. */
export function Sparkline({ values, label, baseline, height = 24 }: SparklineProps) {
  const last = values.at(-1);
  if (last === undefined) return <div style={{ height }} />;

  const all = baseline === undefined ? values : [...values, baseline];
  const low = Math.min(...all);
  const range = Math.max(...all) - low || 1;
  const y = (value: number) => 96 - ((value - low) / range) * 92;
  const x = (index: number) => (index / Math.max(1, values.length - 1)) * 100;
  const colour = baseline === undefined ? tokens.accent : last >= baseline ? tokens.up : tokens.down;

  return (
    <svg className={styles.sparkline} height={height} viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={label}>
      {baseline !== undefined && <line x1="0" x2="100" y1={y(baseline)} y2={y(baseline)} className={styles.baseline} />}
      <polyline points={values.map((value, index) => `${x(index)},${y(value)}`).join(' ')} stroke={colour} />
    </svg>
  );
}
