import type { BacktestReport } from '@kestrel/contracts/strategies';
import { formatMoney, formatPercent } from '@kestrel/lib/money';
import { formatDate } from '@kestrel/lib/time';
import { LineChart } from '@kestrel/ui/line-chart';
import { StatTile } from '@kestrel/ui/stat-tile';
import styles from './backtest-page.module.css';

/** Key figures and profit curve of one backtest. */
export function ReportView({ report }: { report: BacktestReport }) {
  const trend = report.profit < 0 ? 'down' : 'up';
  return (
    <div className={styles.report}>
      <div className={styles.figures}>
        <StatTile label="Profit" value={formatMoney(report.profit, { signed: true })} trend={trend} detail="After fees" />
        <StatTile
          label="Return"
          value={formatPercent(report.totalReturn, { signed: true, digits: 1 })}
          trend={trend}
          detail="On capital needed"
        />
        <StatTile
          label="Largest drawdown"
          value={formatPercent(report.maxDrawdown, { digits: 1 })}
          detail="From a peak"
        />
        <StatTile label="Sharpe ratio" value={report.sharpe.toFixed(2).replace('-', '\u2212')} detail="Annualised" />
        <StatTile
          label="Winning trades"
          value={formatPercent(report.winRate, { digits: 0 })}
          detail={`${report.tradeCount} orders in total`}
        />
      </div>
      <LineChart
        label="Profit of the backtest"
        height={340}
        points={report.equity.map(({ at, profit }) => ({ x: Date.parse(at), y: profit }))}
        formatX={(time) => formatDate(new Date(time))}
        formatY={(profit) => formatMoney(profit)}
      />
      <p className={styles.note}>
        Orders fill in full at the daily close. Spread and market impact are not included, so expect less in live trading.
      </p>
    </div>
  );
}
