import type { PnlPoint, PortfolioSummary } from '@kestrel/contracts/portfolio';
import { formatMoney } from '@kestrel/lib/money';
import { formatTime } from '@kestrel/lib/time';
import { Delta } from '@kestrel/ui/delta';
import { LineChart } from '@kestrel/ui/line-chart';
import { StatTile } from '@kestrel/ui/stat-tile';
import styles from './pnl-chart.module.css';

export interface PnlChartProps {
  /** Desk P&L through the session, oldest first. */
  history: PnlPoint[];
  /** Live totals. The headline figure comes from here. */
  summary: Pick<PortfolioSummary, 'dayPnl' | 'realisedPnl' | 'unrealisedPnl' | 'fees' | 'grossExposure'>;
  /** Height of the plot in pixels. Defaults to 190. */
  height?: number;
}

/** The day of the desk: profit now, what it is made of, and how it got there. */
export function PnlChart({ history, summary, height = 190 }: PnlChartProps) {
  return (
    <div className={styles.panel}>
      <div className={styles.figures}>
        <p className={styles.headline}>
          <Delta value={summary.dayPnl}>{formatMoney(summary.dayPnl, { signed: true })}</Delta>
        </p>
        <StatTile label="Realised" {...profit(summary.realisedPnl)} />
        <StatTile label="Unrealised" {...profit(summary.unrealisedPnl)} />
        <StatTile label="Fees" value={formatMoney(summary.fees)} />
        <StatTile label="Gross exposure" value={formatMoney(summary.grossExposure)} />
      </div>
      <LineChart
        label="Desk P&L today"
        height={height}
        points={history.map(({ at, pnl }) => ({ x: Date.parse(at), y: pnl }))}
        formatX={(time) => formatTime(new Date(time), { seconds: false })}
        formatY={(pnl) => formatMoney(pnl)}
        emptyText="The session is loading"
      />
    </div>
  );
}

function profit(amount: number) {
  return {
    value: formatMoney(amount, { signed: true }),
    trend: amount > 0 ? 'up' : amount < 0 ? 'down' : undefined,
  } as const;
}
