import type { ReactNode } from 'react';
import styles from './delta.module.css';

export interface DeltaProps {
  /** Decides the direction. Zero is neutral. */
  value: number;
  /** Adds an arrow before the text. */
  hasArrow?: boolean;
  /** The formatted value, with its sign. */
  children: ReactNode;
}

/** A number that went up or down, coloured by its direction. */
export function Delta({ value, hasArrow = false, children }: DeltaProps) {
  const direction = value > 0 ? 'up' : value < 0 ? 'down' : 'flat';
  return (
    <span className={styles[direction]}>
      {hasArrow && (
        <span className={styles.arrow} aria-hidden="true">
          {{ up: '\u25B2', down: '\u25BC', flat: '' }[direction]}
        </span>
      )}
      {children}
    </span>
  );
}
