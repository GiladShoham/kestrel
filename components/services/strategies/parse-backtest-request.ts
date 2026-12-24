import type { BacktestRequest, StrategyKind } from '@kestrel/contracts/strategies';
import { HTTPException } from 'hono/http-exception';

const kinds: StrategyKind[] = ['momentum', 'mean-reversion', 'breakout'];

/** Reads a backtest request from a request body. Throws a 400 that says what to fix. */
export function parseBacktestRequest(input: Partial<Record<keyof BacktestRequest, unknown>>): BacktestRequest {
  const kind = kinds.find((candidate) => candidate === input.kind);
  const { symbol, lookback, tradeSize } = input;

  if (!kind) throw invalid(`Kind must be one of ${kinds.join(', ')}`);
  if (typeof symbol !== 'string' || symbol === '') throw invalid('Choose an instrument');
  if (!isWholeNumber(lookback) || lookback < 5 || lookback > 120) throw invalid('Lookback must be 5 to 120 days');
  if (!isWholeNumber(tradeSize) || tradeSize < 1) throw invalid('Trade size must be a whole number above zero');
  return { kind, symbol, lookback, tradeSize };
}

function isWholeNumber(value: unknown): value is number {
  return Number.isInteger(value);
}

function invalid(message: string): HTTPException {
  return new HTTPException(400, { message });
}
