import '@kestrel/ui/theme';
import type { ActivityEntry } from '@kestrel/contracts/events';
import { ActivityFeed } from './index';

const entries: ActivityEntry[] = [
  { id: '4', at: '2026-03-04T14:32:40Z', severity: 'critical', title: 'Trading stopped', detail: 'Maya Levin: Feed is stale' },
  { id: '3', at: '2026-03-04T14:32:05Z', severity: 'warning', title: 'Order rejected: BRDX', detail: 'Order value would be $210,510, over the $150,000 limit' },
  { id: '2', at: '2026-03-04T14:31:12Z', severity: 'info', title: 'Bought 300 ORCA', detail: 'At 183.50, order complete' },
  { id: '1', at: '2026-03-04T14:30:00Z', severity: 'info', title: 'Orca trend is running', detail: 'Changed by Maya Levin' },
];

export function Busy() {
  return (
    <div style={{ width: 340 }}>
      <ActivityFeed entries={entries} />
    </div>
  );
}

export function Quiet() {
  return (
    <div style={{ width: 340 }}>
      <ActivityFeed entries={[]} />
    </div>
  );
}
