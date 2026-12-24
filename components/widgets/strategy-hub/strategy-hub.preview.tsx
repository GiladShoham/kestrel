import '@kestrel/ui/theme';
import type { BacktestReport, StrategyTemplate } from '@kestrel/contracts/strategies';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrategyHub, type StrategyHubProps } from './index';

const steady: StrategyTemplate = {
  id: 'steady-trend',
  name: 'Steady trend',
  description: 'Follows long moves and ignores short ones.',
  kind: 'momentum',
  symbol: 'BRDX',
  lookback: 40,
  tradeSize: 100,
  risk: 'low',
  publishedAt: '2026-02-11T09:00:00Z',
};
const templates: StrategyTemplate[] = [
  steady,
  { ...steady, id: 'robotics-fade', name: 'Robotics fade', kind: 'mean-reversion', symbol: 'ORCA', risk: 'medium' },
  { ...steady, id: 'early-escape', name: 'Early escape', kind: 'breakout', symbol: 'TARN', risk: 'high' },
];

function report(template: StrategyTemplate, slope: number): BacktestReport {
  const equity = Array.from({ length: 80 }, (_, day) => ({
    at: new Date(Date.UTC(2026, 0, day + 1)).toISOString(),
    profit: Math.sin(day / 9) * 400 + day * slope,
  }));
  const profit = equity.at(-1)?.profit ?? 0;
  const { kind, symbol, lookback, tradeSize } = template;
  return {
    request: { kind, symbol, lookback, tradeSize },
    equity,
    profit,
    totalReturn: profit / 20_000,
    maxDrawdown: 0.08,
    sharpe: slope / 20,
    winRate: 0.55,
    tradeCount: 14,
  };
}

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, gcTime: Infinity } } });
queryClient.setQueryData(['strategy-templates'], templates);
queryClient.setQueryData(['traded-symbols'], ['BRDX', 'ORCA', 'TARN']);
templates.forEach((template, index) =>
  queryClient.setQueryData(['template-report', template.id], report(template, 30 - index * 25)),
);

function Example(props: StrategyHubProps) {
  return (
    <div style={{ padding: 16 }}>
      <QueryClientProvider client={queryClient}>
        <StrategyHub {...props} />
      </QueryClientProvider>
    </div>
  );
}

export function Browse() {
  return <Example />;
}

export function ForViewers() {
  return <Example cloneBlockedReason="Not available to a viewer" />;
}
