import '@kestrel/ui/theme';
import { PnlChart } from './index';

const start = Date.parse('2026-03-04T09:30:00Z');
const history = Array.from({ length: 120 }, (_, minute) => ({
  at: new Date(start + minute * 60_000).toISOString(),
  pnl: Math.round(Math.sin(minute / 14) * 900 + minute * 18 - 500),
}));
const summary = { dayPnl: 1940, realisedPnl: 2373, unrealisedPnl: -400, fees: 33, grossExposure: 317_207 };

export function Session() {
  return (
    <div style={{ padding: 16 }}>
      <PnlChart history={history} summary={summary} />
    </div>
  );
}

export function LosingDay() {
  const losing = history.map(({ at, pnl }) => ({ at, pnl: -Math.abs(pnl) }));
  return (
    <div style={{ padding: 16 }}>
      <PnlChart history={losing} summary={{ ...summary, dayPnl: -1733, realisedPnl: -1300 }} />
    </div>
  );
}
