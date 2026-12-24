import type { CloneRequest } from '@kestrel/contracts/strategies';
import { HTTPException } from 'hono/http-exception';

/** Reads the settings of a clone from a request body. Throws a 400 that says what to fix. */
export function parseCloneRequest(input: Partial<Record<keyof CloneRequest, unknown>>): CloneRequest {
  const { symbol, lookback, tradeSize } = input;
  const name = typeof input.name === 'string' ? input.name.trim() : '';

  if (name === '' || name.length > 40) throw invalid('Give the strategy a name of up to 40 characters');
  if (typeof symbol !== 'string' || symbol === '') throw invalid('Choose an instrument');
  if (!isWholeNumber(lookback) || lookback < 5 || lookback > 120) throw invalid('Lookback must be 5 to 120');
  if (!isWholeNumber(tradeSize) || tradeSize < 1) throw invalid('Trade size must be a whole number above zero');
  return { name, symbol, lookback, tradeSize };
}

function isWholeNumber(value: unknown): value is number {
  return Number.isInteger(value);
}

function invalid(message: string): HTTPException {
  return new HTTPException(400, { message });
}
