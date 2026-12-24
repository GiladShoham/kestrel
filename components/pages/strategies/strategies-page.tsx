import { usePositions } from '@kestrel/hooks/use-positions';
import { usePriceHistory } from '@kestrel/hooks/use-quotes';
import { useRisk } from '@kestrel/hooks/use-risk';
import { useSession } from '@kestrel/hooks/use-session';
import { useStrategies } from '@kestrel/hooks/use-strategies';
import { formatMoney } from '@kestrel/lib/money';
import { StatTile } from '@kestrel/ui/stat-tile';
import { StrategyCard } from '@kestrel/widgets/strategy-card';
import styles from './strategies-page.module.css';

/** The deployed strategies, how each is doing today, and the controls to run or pause them. */
export function StrategiesPage() {
  const { strategies, run, pause, changingId, error } = useStrategies();
  const { summary } = usePositions();
  const { killSwitch } = useRisk();
  const { reasonAgainst } = useSession();
  const history = usePriceHistory(strategies.map(({ symbol }) => symbol));

  const pnlOf = (id: string) => summary?.pnlByBook[id] ?? 0;
  const total = strategies.reduce((sum, { id }) => sum + pnlOf(id), 0);
  const runningCount = strategies.filter(({ status }) => status === 'running').length;

  return (
    <div className={styles.page}>
      <div className={styles.summary}>
        <StatTile label="Running" value={`${runningCount} of ${strategies.length}`} />
        <StatTile
          label="All strategies today"
          value={formatMoney(total, { signed: true })}
          trend={total < 0 ? 'down' : 'up'}
        />
        {error && (
          <p className={styles.error} role="alert">
            Nothing changed: {error}
          </p>
        )}
      </div>
      <div className={styles.grid}>
        {strategies.map((strategy) => (
          <StrategyCard
            key={strategy.id}
            strategy={strategy}
            dayPnl={pnlOf(strategy.id)}
            heldQuantity={summary?.positions.find(({ book }) => book === strategy.id)?.quantity ?? 0}
            prices={history[strategy.symbol] ?? []}
            onRun={() => run(strategy.id)}
            onPause={() => pause(strategy.id)}
            isChanging={changingId === strategy.id}
            blockedReason={
              reasonAgainst('strategy:control') ?? (killSwitch.engaged ? 'The kill switch is on' : undefined)
            }
          />
        ))}
      </div>
    </div>
  );
}
