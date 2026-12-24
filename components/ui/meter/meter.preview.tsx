import '@kestrel/ui/theme';
import { Meter } from './index';

export function Levels() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 300, padding: 16 }}>
      <Meter label="Storage" value={0.42} valueText="42 of 100 GB" />
      <Meter label="Seats" value={0.88} valueText="22 of 25, almost full" level="warning" />
      <Meter label="Requests" value={1.2} valueText="1,200 of 1,000, over the limit" level="exceeded" />
    </div>
  );
}
