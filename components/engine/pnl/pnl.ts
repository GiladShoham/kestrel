import type { Fill } from '@kestrel/contracts/orders';
import type { MarkedPosition, PortfolioSummary, Position } from '@kestrel/contracts/portfolio';

/** The parts of a fill that change a position. */
export type FillInput = Pick<Fill, 'side' | 'quantity' | 'price' | 'fee'>;

/** A position that has not traded yet. */
export function emptyPosition(book: string, symbol: string): Position {
  return { book, symbol, quantity: 0, averagePrice: 0, realisedPnl: 0, fees: 0 };
}

/** Returns the position after a fill, using average cost. Trading through zero closes the old side and opens the new one. */
export function applyFill(position: Position, fill: FillInput): Position {
  const traded = fill.side === 'buy' ? fill.quantity : -fill.quantity;
  const quantity = position.quantity + traded;
  const fees = position.fees + fill.fee;
  const isAdding = position.quantity === 0 || Math.sign(position.quantity) === Math.sign(traded);

  if (isAdding) {
    const cost = position.quantity * position.averagePrice + traded * fill.price;
    return { ...position, quantity, averagePrice: cost / quantity, fees };
  }

  const closed = Math.min(Math.abs(traded), Math.abs(position.quantity)) * Math.sign(position.quantity);
  const realisedPnl = position.realisedPnl + closed * (fill.price - position.averagePrice);
  const hasFlipped = quantity !== 0 && Math.sign(quantity) !== Math.sign(position.quantity);
  const averagePrice = quantity === 0 ? 0 : hasFlipped ? fill.price : position.averagePrice;
  return { ...position, quantity, averagePrice, realisedPnl, fees };
}

/** Values a position at a price. */
export function markPosition(position: Position, lastPrice: number): MarkedPosition {
  return {
    ...position,
    lastPrice,
    marketValue: position.quantity * lastPrice,
    unrealisedPnl: position.quantity * (lastPrice - position.averagePrice),
  };
}

/** Adds up valued positions into desk totals. */
export function summarisePositions(positions: MarkedPosition[]): PortfolioSummary {
  const sum = (pick: (position: MarkedPosition) => number) =>
    positions.reduce((total, position) => total + pick(position), 0);
  const realisedPnl = sum((position) => position.realisedPnl);
  const unrealisedPnl = sum((position) => position.unrealisedPnl);
  const fees = sum((position) => position.fees);

  return {
    positions,
    realisedPnl,
    unrealisedPnl,
    fees,
    dayPnl: realisedPnl + unrealisedPnl - fees,
    grossExposure: totals(positions, 'symbol', (position) => position.marketValue).reduce(
      (total, [, value]) => total + Math.abs(value),
      0,
    ),
    pnlByBook: Object.fromEntries(
      totals(positions, 'book', (position) => position.realisedPnl + position.unrealisedPnl - position.fees),
    ),
  };
}

function totals(
  positions: MarkedPosition[],
  key: 'book' | 'symbol',
  pick: (position: MarkedPosition) => number,
): [string, number][] {
  const groups = Object.groupBy(positions, (position) => position[key]);
  return Object.entries(groups).map(([name, group = []]) => [
    name,
    group.reduce((total, position) => total + pick(position), 0),
  ]);
}
