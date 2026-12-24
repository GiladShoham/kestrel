import type {
  BacktestReport,
  BacktestRequest,
  CloneRequest,
  Strategy,
  StrategyTemplate,
} from '@kestrel/contracts/strategies';
import { createHttpClient, type ClientOptions } from '@kestrel/lib/http-client';

export interface StrategiesClient {
  list(): Promise<Strategy[]>;
  /** Starts live trading of a strategy. */
  run(strategyId: string): Promise<Strategy>;
  /** Stops live trading of a strategy. Its position stays open. */
  pause(strategyId: string): Promise<Strategy>;
  /** Simulates a strategy over the past year. */
  backtest(request: BacktestRequest): Promise<BacktestReport>;
  /** Marketplace templates, newest first. */
  listTemplates(): Promise<StrategyTemplate[]>;
  /** Adds a paused strategy based on a template. */
  cloneTemplate(templateId: string, request: CloneRequest): Promise<Strategy>;
}

/** Creates a client for the strategies service. */
export function createStrategiesClient(options: ClientOptions): StrategiesClient {
  const http = createHttpClient(options);
  return {
    list: () => http.get('/'),
    run: (strategyId) => http.post(`/${strategyId}/run`),
    pause: (strategyId) => http.post(`/${strategyId}/pause`),
    backtest: (request) => http.post('/backtests', request),
    listTemplates: () => http.get('/templates'),
    cloneTemplate: (templateId, request) => http.post(`/templates/${templateId}/clone`, request),
  };
}
