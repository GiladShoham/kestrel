import type { ReactNode } from 'react';
import styles from './badge.module.css';

export type BadgeTone = 'neutral' | 'active' | 'positive' | 'negative' | 'warning';

export interface BadgeProps {
  /** Defaults to `neutral`. */
  tone?: BadgeTone;
  children: ReactNode;
}

const marks: Record<BadgeTone, ReactNode> = {
  neutral: <circle cx="5" cy="5" r="3.5" />,
  active: (
    <>
      <circle cx="5" cy="5" r="3.5" />
      <path d="M5 1.5a3.5 3.5 0 0 0 0 7Z" className={styles.solid} />
    </>
  ),
  positive: <circle cx="5" cy="5" r="3.5" className={styles.solid} />,
  negative: <path d="M2 2 8 8M8 2 2 8" />,
  warning: <path d="M5 1.5 9 8.5H1Z" className={styles.solid} />,
};

/** Names the state of something in one or two words. Each tone has its own mark as well as its own colour. */
export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`}>
      <svg className={styles.mark} viewBox="0 0 10 10" aria-hidden="true">
        {marks[tone]}
      </svg>
      {children}
    </span>
  );
}
