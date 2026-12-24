import type { PricePoint } from '@kestrel/contracts/market-data';
import type { BacktestReport, BacktestRequest, EquityPoint } from '@kestrel/contracts/strategies';
import { estimateFee } from '@kestrel/engine/fees';
import { applyFill, emptyPosition, markPosition, summarisePositions } from '@kestrel/engine/pnl';
import { orderForSignal, readSignal } from '@kestrel/engine/strategy-runner';
import { maxDrawdown, sharpeRatio } from './performance';

/**
 * Replays a strategy over daily closes, oldest first. Each day it reads the signal and trades at that day's close.
 * The capital behind the ratios is the trade size times the first price.
 */
export function runBacktest(request: BacktestRequest, history: PricePoint[]): BacktestReport {
  const strategy = { id: 'backtest', symbol: request.symbol, tradeSize: request.tradeSize };
  const prices = history.map((point) => point.price);
  const equity: EquityPoint[] = [];
  const roundTrips: number[] = [];
  let position = emptyPosition(strategy.id, strategy.symbol);
  let tradeCount = 0;

  history.forEach(({ at, price }, day) => {
    const signal = readSignal(request, prices.slice(0, day + 1));
    const order = orderForSignal(strategy, signal, position.quantity);
    if (order) {
      const { side, quantity } = order;
      const fee = estimateFee({ side, quantity, notional: quantity * price, venue: 'dark-pool' });
      const next = applyFill(position, { side, quantity, price, fee });
      if (position.quantity !== 0) roundTrips.push(next.realisedPnl - position.realisedPnl);
      position = next;
      tradeCount += 1;
    }
    equity.push({ at, profit: summarisePositions([markPosition(position, price)]).dayPnl });
  });

  const capital = request.tradeSize * (prices[0] ?? 0);
  const profits = equity.map((point) => point.profit);
  const profit = profits.at(-1) ?? 0;

  return {
    request,
    equity,
    profit,
    totalReturn: capital === 0 ? 0 : profit / capital,
    maxDrawdown: capital === 0 ? 0 : maxDrawdown(profits) / capital,
    sharpe: sharpeRatio(profits),
    winRate: roundTrips.length === 0 ? 0 : roundTrips.filter((result) => result > 0).length / roundTrips.length,
    tradeCount,
  };
}
