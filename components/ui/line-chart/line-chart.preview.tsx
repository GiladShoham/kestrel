import '@kestrel/ui/theme';
import { LineChart } from './index';

const shared = {
  formatX: (x: number) => `Day ${Math.round(x)}`,
  formatY: (y: number) => `${Math.round(y)}`,
};
const wave = Array.from({ length: 60 }, (_, x) => ({ x, y: Math.sin(x / 9) * 80 + x }));

export function AroundZero() {
  return (
    <div style={{ padding: 16 }}>
      <LineChart {...shared} label="Balance" points={wave} />
    </div>
  );
}

export function Empty() {
  return (
    <div style={{ padding: 16 }}>
      <LineChart {...shared} label="Balance" points={[]} emptyText="The first point arrives in a minute" />
    </div>
  );
}
