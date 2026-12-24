import '@kestrel/ui/theme';
import { BarList } from './index';

const items = [
  { id: 'n', label: 'North', value: 0.31, valueText: '+31%' },
  { id: 'e', label: 'East', value: 0.08, valueText: '+8%' },
  { id: 's', label: 'South', value: -0.12, valueText: '\u221212%' },
];

export function GainsAndLosses() {
  return (
    <div style={{ width: 420, padding: 16 }}>
      <BarList label="Growth by region" items={items} />
    </div>
  );
}

export function OnlyGains() {
  return (
    <div style={{ width: 420, padding: 16 }}>
      <BarList label="Growth by region" items={items.slice(0, 2)} />
    </div>
  );
}
