import '@kestrel/ui/theme';
import { Delta } from './index';

export function Directions() {
  return (
    <div style={{ display: 'flex', gap: 24, padding: 16 }}>
      <Delta value={1} hasArrow>
        +1.25%
      </Delta>
      <Delta value={-1} hasArrow>
        {'\u2212'}0.80%
      </Delta>
      <Delta value={0}>0.00%</Delta>
    </div>
  );
}
