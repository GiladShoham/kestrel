import type { ReactNode } from 'react';
import styles from './badge.module.css';

export type BadgeTone = 'neutral' | 'active' | 'positive' | 'negative' | 'warning';

export interface BadgeProps {
  /** Defaults to `neutral`. */
  tone?: BadgeTone;
  children: ReactNode;
}

const marks: Record<BadgeTone, string> = {
  neutral: '\u25CB',
  active: '\u25D0',
  positive: '\u25CF',
  negative: '\u2715',
  warning: '\u25B2',
};

/** Names the state of something in one or two words. Each tone has its own mark as well as its own colour. */
export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`}>
      <span className={styles.mark} aria-hidden="true">
        {marks[tone]}
      </span>
      {children}
    </span>
  );
}
