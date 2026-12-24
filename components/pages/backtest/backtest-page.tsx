import type { BacktestReport, BacktestRequest } from '@kestrel/contracts/strategies';
import { useQuotes } from '@kestrel/hooks/use-quotes';
import { useSession } from '@kestrel/hooks/use-session';
import { useBacktest } from '@kestrel/hooks/use-strategies';
import { Card } from '@kestrel/ui/card';
import { BacktestForm } from '@kestrel/widgets/backtest-form';
import styles from './backtest-page.module.css';
import { ReportView } from './report-view';

const defaultRequest: BacktestRequest = { kind: 'momentum', symbol: 'VELA', lookback: 20, tradeSize: 100 };

/** Tries a strategy on the past year of prices. */
export function BacktestPage() {
  const symbols = useQuotes().map(({ symbol }) => symbol);
  const { report, start, isRunning, error } = useBacktest();
  const { reasonAgainst } = useSession();

  return (
    <div className={styles.page}>
      <Card title="Settings">
        <BacktestForm
          symbols={symbols.length > 0 ? symbols : [defaultRequest.symbol]}
          initial={report?.request ?? defaultRequest}
          onSubmit={start}
          isRunning={isRunning}
          blockedReason={reasonAgainst('backtest:run')}
        />
        {error && (
          <p className={styles.error} role="alert">
            The backtest did not run: {error}
          </p>
        )}
      </Card>
      <Card title={report ? describe(report) : 'Result'}>
        {report ? (
          <ReportView report={report} />
        ) : (
          <p className={styles.empty}>
            Choose a signal and an instrument, then run a backtest to see how it would have done over the past year.
          </p>
        )}
      </Card>
    </div>
  );
}

const kindNames = { momentum: 'Momentum', 'mean-reversion': 'Mean reversion', breakout: 'Breakout' };

function describe({ request }: BacktestReport): string {
  return `${kindNames[request.kind]} on ${request.symbol}, ${request.lookback} days, ${request.tradeSize} shares`;
}
