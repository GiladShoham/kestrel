import type { OrderDraft } from '@kestrel/contracts/orders';
import type { Strategy } from '@kestrel/contracts/strategies';
import { simpleMovingAverage, zScore } from '@kestrel/lib/indicators';

/** The position a strategy wants now. `hold` keeps whatever it has. */
export type Signal = 'long' | 'short' | 'flat' | 'hold';

export type SignalSettings = Pick<Strategy, 'kind' | 'lookback'>;

/** How far apart the averages must be before momentum takes a side. */
const trendThreshold = 0.0005;
const stretchedScore = 2;
const settledScore = 0.5;

/** Reads the signal of a strategy from past prices, oldest first. Holds until there are enough prices. */
export function readSignal({ kind, lookback }: SignalSettings, prices: number[]): Signal {
  if (prices.length <= lookback) return 'hold';
  switch (kind) {
    case 'momentum':
      return readMomentum(prices, lookback);
    case 'mean-reversion':
      return readMeanReversion(prices.slice(-lookback));
    case 'breakout':
      return readBreakout(prices.slice(-lookback - 1));
  }
}

/** Returns the market order that takes a strategy from the shares it holds to what the signal asks for, or null. */
export function orderForSignal(
  strategy: Pick<Strategy, 'id' | 'symbol' | 'tradeSize'>,
  signal: Signal,
  heldQuantity: number,
): OrderDraft | null {
  if (signal === 'hold') return null;
  const target = { long: strategy.tradeSize, short: -strategy.tradeSize, flat: 0 }[signal];
  const difference = target - heldQuantity;
  if (difference === 0) return null;
  return {
    symbol: strategy.symbol,
    side: difference > 0 ? 'buy' : 'sell',
    type: 'market',
    quantity: Math.abs(difference),
    strategyId: strategy.id,
  };
}

function readMomentum(prices: number[], lookback: number): Signal {
  const fast = simpleMovingAverage(prices, Math.max(2, Math.round(lookback / 4)));
  const slow = simpleMovingAverage(prices, lookback);
  if (fast === undefined || slow === undefined) return 'hold';
  const trend = fast / slow - 1;
  if (Math.abs(trend) < trendThreshold) return 'hold';
  return trend > 0 ? 'long' : 'short';
}

function readMeanReversion(window: number[]): Signal {
  const score = zScore(window);
  if (score <= -stretchedScore) return 'long';
  if (score >= stretchedScore) return 'short';
  return Math.abs(score) <= settledScore ? 'flat' : 'hold';
}

function readBreakout(window: number[]): Signal {
  const range = window.slice(0, -1);
  const last = window.at(-1);
  if (last === undefined) return 'hold';
  if (last > Math.max(...range)) return 'long';
  return last < Math.min(...range) ? 'short' : 'hold';
}
