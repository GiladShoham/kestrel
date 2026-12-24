import { useSession } from '@kestrel/hooks/use-session';
import { StrategyHub } from '@kestrel/widgets/strategy-hub';

/** Where the desk finds its next strategy. */
export function MarketplacePage() {
  const { reasonAgainst } = useSession();
  return (
    <StrategyHub
      cloneBlockedReason={reasonAgainst('strategy:create')}
      backtestBlockedReason={reasonAgainst('backtest:run')}
    />
  );
}
