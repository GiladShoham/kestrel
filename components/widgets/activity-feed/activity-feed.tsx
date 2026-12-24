import type { ActivityEntry, ActivitySeverity } from '@kestrel/contracts/events';
import { formatTime } from '@kestrel/lib/time';
import { Badge, type BadgeTone } from '@kestrel/ui/badge';
import styles from './activity-feed.module.css';

export interface ActivityFeedProps {
  /** Newest first. */
  entries: ActivityEntry[];
}

const tones: Record<ActivitySeverity, BadgeTone> = { info: 'neutral', warning: 'warning', critical: 'negative' };

/** What just happened on the desk: orders, strategies and risk. */
export function ActivityFeed({ entries }: ActivityFeedProps) {
  if (entries.length === 0) {
    return <p className={styles.empty}>Quiet so far. Orders, strategy changes and risk alerts appear here.</p>;
  }
  return (
    <ol className={styles.feed}>
      {entries.map(({ id, at, severity, title, detail }) => (
        <li key={id} className={styles.entry}>
          <time dateTime={at} className={styles.muted}>
            {formatTime(at)}
          </time>
          <div>
            {severity === 'info' ? title : <Badge tone={tones[severity]}>{title}</Badge>}
            <p className={styles.muted}>{detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
