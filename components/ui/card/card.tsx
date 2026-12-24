import { useId, type ReactNode } from 'react';
import styles from './card.module.css';

export interface CardProps {
  title: string;
  /** Controls or a short status, shown at the end of the title row. */
  actions?: ReactNode;
  /** Lets tables and lists run to the edges. */
  isFlush?: boolean;
  children: ReactNode;
}

/** A titled panel that groups one topic on a page. */
export function Card({ title, actions, isFlush = false, children }: CardProps) {
  const titleId = useId();
  return (
    <section className={styles.card} aria-labelledby={titleId}>
      <header className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {actions}
      </header>
      <div className={isFlush ? undefined : styles.body}>{children}</div>
    </section>
  );
}
