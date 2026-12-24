import '@kestrel/ui/theme';
import { useState } from 'react';
import type { LimitUsage } from '@kestrel/contracts/risk';
import { RiskPanel } from './index';

const usage: LimitUsage[] = [
  { limit: { id: 'order-value', label: 'Order value', maximum: 150_000 }, used: 72_648, utilisation: 48, level: 'ok' },
  { limit: { id: 'gross-exposure', label: 'Gross exposure', maximum: 500_000 }, used: 447_000, utilisation: 89, level: 'warning' },
  { limit: { id: 'daily-loss', label: 'Daily loss', maximum: 10_000 }, used: 11_300, utilisation: 113, level: 'breached' },
];

export function ReadOnly() {
  return (
    <div style={{ width: 320, padding: 16 }}>
      <RiskPanel usage={usage} />
    </div>
  );
}

export function Editable() {
  const [current, setCurrent] = useState(usage);
  return (
    <div style={{ width: 380, padding: 16 }}>
      <RiskPanel
        usage={current}
        onLimitChange={(id, maximum) =>
          setCurrent(
            current.map((entry) =>
              entry.limit.id === id
                ? { ...entry, limit: { ...entry.limit, maximum }, utilisation: (entry.used / maximum) * 100 }
                : entry,
            ),
          )
        }
      />
    </div>
  );
}
