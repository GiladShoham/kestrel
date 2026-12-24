import { tokens } from '@kestrel/ui/theme';
import styles from './meter.module.css';

export interface MeterProps {
  label: string;
  /** Share used, as a fraction: 0.8 fills 80% of the track. Values above 1 fill it completely. */
  value: number;
  /** The value in words, shown next to the label. */
  valueText: string;
  /** Defaults to `normal`. */
  level?: 'normal' | 'warning' | 'exceeded';
}

const colours = { normal: tokens.accent, warning: tokens.warning, exceeded: tokens.down };

/** Shows how much of a fixed allowance is used, with a tick at 80%. */
export function Meter({ label, value, valueText, level = 'normal' }: MeterProps) {
  const share = Math.max(0, Math.min(1, value));
  return (
    <div
      className={styles.meter}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={1}
      aria-valuenow={share}
      aria-valuetext={valueText}
    >
      <div className={styles.text}>
        <span>{label}</span>
        <span className={styles.value}>{valueText}</span>
      </div>
      <div className={styles.track}>
        <div className={styles.fill} style={{ width: `${share * 100}%`, background: colours[level] }} />
      </div>
    </div>
  );
}
