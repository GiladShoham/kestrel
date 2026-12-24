import '@kestrel/ui/theme';
import { useState } from 'react';
import type { Quote } from '@kestrel/contracts/market-data';
import { Watchlist } from './index';

function quote(symbol: string, name: string, last: number, previousClose: number): Quote {
  return {
    symbol,
    name,
    last,
    previousClose,
    change: last / previousClose - 1,
    bid: last - 0.01,
    ask: last + 0.01,
    bidSize: 300,
    askSize: 500,
    volume: 120_000,
    at: '2026-03-04T14:32:00Z',
  };
}

const quotes = [
  quote('ORCA', 'Orca Robotics', 185.1, 182.4),
  quote('VELA', 'Vela Semiconductor', 92.46, 94.15),
  quote('MOSS', 'Moss Foods', 52.6, 52.6),
];
const history = {
  ORCA: [182.4, 181.2, 180.6, 182.9, 184, 183.7, 185.1],
  VELA: [94.2, 94.8, 93.9, 93.1, 92.7, 92.9, 92.5],
  MOSS: [52.6, 52.7, 52.5, 52.6],
};

export function Live() {
  const [symbol, setSymbol] = useState('ORCA');
  return (
    <div style={{ width: 340 }}>
      <Watchlist quotes={quotes} history={history} selectedSymbol={symbol} onSelect={setSymbol} />
    </div>
  );
}

export function Waiting() {
  return (
    <div style={{ width: 340 }}>
      <Watchlist quotes={[]} history={{}} onSelect={() => {}} />
    </div>
  );
}
