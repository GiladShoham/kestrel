import type { Strategy } from '@kestrel/contracts/strategies';
import { formatMoney, formatQuantity } from '@kestrel/lib/money';
import { Badge } from '@kestrel/ui/badge';
import { Button } from '@kestrel/ui/button';
import { Card } from '@kestrel/ui/card';
import { Delta } from '@kestrel/ui/delta';
import { Sparkline } from '@kestrel/ui/sparkline';
import styles from './strategy-card.module.css';

export interface StrategyCardProps {
  strategy: Strategy;
  /** Profit of the strategy today in dollars, after fees. */
  dayPnl: number;
  /** Shares the strategy holds now. Negative when short. */
  heldQuantity: number;
  /** Prices of its instrument today, oldest first. */
  prices: number[];
  onRun: () => void;
  onPause: () => void;
  isChanging?: boolean;
  /** Disables the controls and says why. */
  blockedReason?: string;
}

const kinds: Record<Strategy['kind'], string> = {
  momentum: 'Momentum',
  'mean-reversion': 'Mean reversion',
  breakout: 'Breakout',
};

/** One strategy: what it does, how it is doing today, and the control to run or pause it. */
export function StrategyCard({
  strategy,
  dayPnl,
  heldQuantity,
  prices,
  onRun,
  onPause,
  isChanging,
  blockedReason,
}: StrategyCardProps) {
  const isRunning = strategy.status === 'running';

  return (
    <Card
      title={strategy.name}
      actions={<Badge tone={isRunning ? 'positive' : 'neutral'}>{isRunning ? 'Running' : 'Paused'}</Badge>}
    >
      <p className={styles.description}>{strategy.description}</p>
      <div className={styles.result}>
        <div>
          <p className={styles.label}>Today</p>
          <p className={styles.pnl}>
            <Delta value={dayPnl}>{formatMoney(dayPnl, { signed: true })}</Delta>
          </p>
        </div>
        <Sparkline label={`${strategy.symbol} price today`} values={prices} height={44} />
      </div>
      <dl className={styles.facts}>
        <dt>Instrument</dt>
        <dd>{strategy.symbol}</dd>
        <dt>Signal</dt>
        <dd>
          {kinds[strategy.kind]} over {strategy.lookback} minutes
        </dd>
        <dt>Holding</dt>
        <dd>{describeHolding(heldQuantity)}</dd>
      </dl>
      <div className={styles.controls}>
        <Button
          variant={isRunning ? 'secondary' : 'primary'}
          onClick={isRunning ? onPause : onRun}
          isBusy={isChanging}
          disabled={blockedReason !== undefined}
          aria-label={`${isRunning ? 'Pause' : 'Run'} ${strategy.name}`}
        >
          {isRunning ? 'Pause' : 'Run'}
        </Button>
        {blockedReason && <span className={styles.label}>{blockedReason}</span>}
      </div>
    </Card>
  );
}

function describeHolding(quantity: number): string {
  if (quantity === 0) return 'Nothing';
  return `${formatQuantity(Math.abs(quantity))} shares ${quantity > 0 ? 'long' : 'short'}`;
}
