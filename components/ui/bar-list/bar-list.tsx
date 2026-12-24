import { tokens } from '@kestrel/ui/theme';
import styles from './bar-list.module.css';

export interface BarListItem {
  id: string;
  label: string;
  /** Length and direction of the bar. */
  value: number;
  /** The formatted value, with its sign. */
  valueText: string;
}

export interface BarListProps {
  /** Names the list for screen readers. */
  label: string;
  items: BarListItem[];
}

/** Compares a few values as bars around a shared zero line: teal to the right, rust to the left. */
export function BarList({ label, items }: BarListProps) {
  const low = Math.min(0, ...items.map(({ value }) => value));
  const high = Math.max(0, ...items.map(({ value }) => value));
  const share = (amount: number) => (amount / (high - low || 1)) * 100;
  const zero = share(-low);

  return (
    <ul className={styles.list} aria-label={label}>
      {items.map(({ id, label: name, value, valueText }) => (
        <li key={id} className={styles.item}>
          <span className={styles.name}>{name}</span>
          <span className={styles.track} aria-hidden="true">
            <span
              className={`${styles.bar} ${value < 0 ? styles.negative : styles.positive}`}
              style={{
                left: `${value < 0 ? zero - share(-value) : zero}%`,
                width: `${share(Math.abs(value))}%`,
                background: value < 0 ? tokens.down : tokens.up,
              }}
            />
            <span className={styles.zero} style={{ left: `${zero}%` }} />
          </span>
          <span className={styles.value}>{valueText}</span>
        </li>
      ))}
    </ul>
  );
}
