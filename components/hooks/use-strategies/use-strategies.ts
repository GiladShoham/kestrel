import { createStrategiesClient } from '@kestrel/clients/strategies';
import type { BacktestReport, BacktestRequest, Strategy } from '@kestrel/contracts/strategies';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const client = createStrategiesClient({ baseUrl: '/api/strategies' });
const strategiesKey = ['strategies'];

export interface StrategiesState {
  strategies: Strategy[];
  run: (strategyId: string) => void;
  pause: (strategyId: string) => void;
  /** The strategy that is being run or paused right now. */
  changingId?: string;
  /** Why the last change failed. */
  error?: string;
}

export interface BacktestState {
  /** The latest result. It stays while the next one runs. */
  report?: BacktestReport;
  start: (request: BacktestRequest) => void;
  isRunning: boolean;
  /** Why the last backtest failed. */
  error?: string;
}

/** The deployed strategies, with controls to run and pause them. */
export function useStrategies(): StrategiesState {
  const queryClient = useQueryClient();
  const { data = [] } = useQuery({ queryKey: strategiesKey, queryFn: client.list, refetchInterval: 2000 });
  const change = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'run' | 'pause' }) => client[action](id),
    onSettled: () => queryClient.invalidateQueries({ queryKey: strategiesKey }),
  });
  return {
    strategies: data,
    run: (id) => change.mutate({ id, action: 'run' }),
    pause: (id) => change.mutate({ id, action: 'pause' }),
    changingId: change.isPending ? change.variables.id : undefined,
    error: change.error?.message,
  };
}

/** Runs backtests one at a time. The last report is kept when the user leaves the page and comes back. */
export function useBacktest(): BacktestState {
  const queryClient = useQueryClient();
  const report = useQuery<BacktestReport | null>({
    queryKey: ['backtest-report'],
    queryFn: () => null,
    enabled: false,
    gcTime: Infinity,
  });
  const backtest = useMutation({
    mutationFn: client.backtest,
    onSuccess: (result) => queryClient.setQueryData(['backtest-report'], result),
  });
  return {
    report: report.data ?? undefined,
    start: backtest.mutate,
    isRunning: backtest.isPending,
    error: backtest.error?.message,
  };
}
