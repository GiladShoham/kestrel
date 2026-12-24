import '@kestrel/ui/theme';
import { Sparkline } from './index';

const rising = [10, 11, 10.5, 12, 11.8, 13, 12.6, 14, 15, 14.7];
const falling = rising.toReversed();

export function AgainstBaseline() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 160, padding: 16 }}>
      <Sparkline label="Rising" values={rising} baseline={11} />
      <Sparkline label="Falling" values={falling} baseline={13} />
    </div>
  );
}

export function Neutral() {
  return (
    <div style={{ width: 240, padding: 16 }}>
      <Sparkline label="Messages per minute" values={rising} height={48} />
    </div>
  );
}
