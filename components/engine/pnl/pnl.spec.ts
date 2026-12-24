import { describe, expect, it } from 'vitest';
import { applyFill, emptyPosition, markPosition, summarisePositions, type FillInput } from './index';

const fill = (side: FillInput['side'], quantity: number, price: number, fee = 0): FillInput => ({
  side,
  quantity,
  price,
  fee,
});
const after = (...fills: FillInput[]) => fills.reduce(applyFill, emptyPosition('manual', 'ORCA'));

describe('applyFill', () => {
  it('averages the cost when adding', () => {
    expect(after(fill('buy', 100, 10), fill('buy', 100, 20))).toMatchObject({ quantity: 200, averagePrice: 15 });
  });

  it('books profit when reducing and keeps the average', () => {
    expect(after(fill('buy', 100, 10), fill('sell', 40, 15))).toMatchObject({
      quantity: 60,
      averagePrice: 10,
      realisedPnl: 200,
    });
  });

  it('books profit on shorts when the price falls', () => {
    expect(after(fill('sell', 100, 10), fill('buy', 100, 8))).toMatchObject({
      quantity: 0,
      averagePrice: 0,
      realisedPnl: 200,
    });
  });

  it('flips through zero at the fill price', () => {
    expect(after(fill('buy', 100, 10), fill('sell', 150, 12))).toMatchObject({
      quantity: -50,
      averagePrice: 12,
      realisedPnl: 200,
    });
  });

  it('adds up fees', () => {
    expect(after(fill('buy', 1, 10, 0.5), fill('sell', 1, 10, 0.25)).fees).toBe(0.75);
  });
});

describe('summarisePositions', () => {
  const long = markPosition({ ...after(fill('buy', 100, 10, 1)), book: 'a' }, 12);
  const short = markPosition({ ...after(fill('sell', 50, 10, 1)), book: 'b' }, 12);

  it('takes fees out of the day P&L', () => {
    expect(summarisePositions([long, short])).toMatchObject({ unrealisedPnl: 100, fees: 2, dayPnl: 98 });
  });

  it('nets exposure within an instrument and splits P&L by book', () => {
    const summary = summarisePositions([long, short]);
    expect(summary.grossExposure).toBe(600);
    expect(summary.pnlByBook).toEqual({ a: 199, b: -101 });
  });
});
