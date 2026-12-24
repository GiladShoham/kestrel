import '@kestrel/ui/theme';
import type { MarkedPosition } from '@kestrel/contracts/portfolio';
import { PositionsTable } from './index';

function position(book: string, symbol: string, quantity: number, averagePrice: number, lastPrice: number, realisedPnl: number): MarkedPosition {
  return {
    book,
    symbol,
    quantity,
    averagePrice,
    lastPrice,
    realisedPnl,
    fees: 2,
    marketValue: quantity * lastPrice,
    unrealisedPnl: quantity * (lastPrice - averagePrice),
  };
}

const positions = [
  position('orca-trend', 'ORCA', 300, 180.51, 183.62, 981),
  position('manual', 'KORE', -1000, 28.95, 28.93, 0),
  position('manual', 'HLYX', 800, 37.32, 36.71, 0),
  position('vela-fade', 'VELA', 0, 0, 92.46, 990),
];

export function LongShortAndClosed() {
  return <PositionsTable positions={positions} strategyNames={{ 'orca-trend': 'Orca trend', 'vela-fade': 'Vela fade' }} />;
}

export function Empty() {
  return <PositionsTable positions={[]} />;
}
