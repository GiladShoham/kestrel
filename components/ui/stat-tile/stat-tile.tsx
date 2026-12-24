import styles from './stat-tile.module.css';

export interface StatTileProps {
  label: string;
  /** The formatted value, with its sign when it is a gain or a loss. */
  value: string;
  /** Colours the value as a gain or a loss. */
  trend?: 'up' | 'down';
  /** A few words of context under the value. */
  detail?: string;
}

/** One figure with its name. */
export function StatTile({ label, value, trend, detail }: StatTileProps) {
  return (
    <dl className={styles.tile}>
      <dt className={styles.label}>{label}</dt>
      <dd className={`${styles.value} ${trend ? styles[trend] : ''}`}>{value}</dd>
      {detail && <dd className={styles.detail}>{detail}</dd>}
    </dl>
  );
}
