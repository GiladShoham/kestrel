import '@kestrel/ui/theme';
import type { Strategy } from '@kestrel/contracts/strategies';
import { StrategyCard, type StrategyCardProps } from './index';

const strategy: Strategy = {
  id: 'orca-trend',
  name: 'Orca trend',
  description: 'Follows the intraday trend in robotics.',
  kind: 'momentum',
  symbol: 'ORCA',
  status: 'running',
  lookback: 60,
  tradeSize: 300,
};
const prices = [182, 181, 179, 178.4, 180, 181.5, 181, 183, 183.6];

function Example(props: Partial<StrategyCardProps>) {
  return (
    <div style={{ width: 360, padding: 16 }}>
      <StrategyCard
        strategy={strategy}
        dayPnl={1908}
        heldQuantity={300}
        prices={prices}
        onRun={() => {}}
        onPause={() => {}}
        {...props}
      />
    </div>
  );
}

export function Running() {
  return <Example />;
}

export function Paused() {
  return <Example strategy={{ ...strategy, status: 'paused', templateId: 'fast-trend' }} dayPnl={-240} heldQuantity={0} />;
}

export function Blocked() {
  return <Example strategy={{ ...strategy, status: 'paused' }} blockedReason="The kill switch is on" />;
}
