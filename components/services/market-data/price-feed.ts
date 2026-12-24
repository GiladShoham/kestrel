import type { HistoryResolution, PricePoint, Quote } from '@kestrel/contracts/market-data';
import { roundToCents } from '@kestrel/lib/money';
import { minutesBefore } from '@kestrel/lib/time';
import { instruments, type Instrument } from './instruments';
import { createRandom } from './random';

/** A simulated exchange feed. */
export interface PriceFeed {
  quotes(): Quote[];
  /** Past prices, oldest first, or undefined for an unknown symbol. */
  history(symbol: string, resolution: HistoryResolution): PricePoint[] | undefined;
  /** Moves every price to a new moment. */
  tick(now: Date): void;
}

const sessionMinutes = 240;
const historyDays = 260;
const ticksPerMinute = 60;
const minutesPerYear = 252 * 390;
const maximumMinutePoints = 1000;

/** Creates a feed whose session started four hours before `now`. The same prices come out on every start. */
export function createPriceFeed(now: Date): PriceFeed {
  const simulations = new Map(instruments.map((instrument) => [instrument.symbol, simulate(instrument, now)]));

  return {
    quotes: () => [...simulations.values()].map((simulation) => simulation.quote()),
    history: (symbol, resolution) => simulations.get(symbol)?.[resolution],
    tick: (moment) => simulations.forEach((simulation) => simulation.tick(moment)),
  };
}

function simulate({ symbol, name, previousClose, volatility }: Instrument, start: Date) {
  const random = createRandom(symbol);
  const minuteVolatility = volatility / Math.sqrt(minutesPerYear);
  const day = simulateDays(symbol, previousClose, volatility, start);

  let price = previousClose * (1 + random.gaussian() * minuteVolatility * 4);
  let trend = 0;
  let volume = 0;
  let at = start;
  let sizes = { bid: 0, ask: 0 };

  function move(scale: number) {
    // Trends fade slowly, which gives the strategies something to find.
    trend = trend * 0.95 + random.gaussian() * minuteVolatility * 0.03 * scale;
    price *= 1 + (trend + random.gaussian() * minuteVolatility) * scale;
    volume += Math.round((2000 + random.next() * 9000) * scale);
    sizes = { bid: 100 * Math.ceil(random.next() * 9), ask: 100 * Math.ceil(random.next() * 9) };
  }

  const minute: PricePoint[] = Array.from({ length: sessionMinutes }, (_, index) => {
    move(1);
    return { at: minutesBefore(start, sessionMinutes - 1 - index).toISOString(), price: roundToCents(price) };
  });

  return {
    minute,
    day,
    tick(now: Date) {
      move(1 / Math.sqrt(ticksPerMinute));
      at = now;
      const latest = minute.at(-1);
      if (!latest || now.getTime() - Date.parse(latest.at) >= 60_000) {
        minute.push({ at: now.toISOString(), price: roundToCents(price) });
        if (minute.length > maximumMinutePoints) minute.shift();
      }
    },
    quote(): Quote {
      const halfSpread = Math.max(0.01, price * 0.00012);
      const last = roundToCents(price);
      return {
        symbol,
        name,
        bid: roundToCents(price - halfSpread),
        ask: roundToCents(price + halfSpread),
        bidSize: sizes.bid,
        askSize: sizes.ask,
        last,
        previousClose,
        change: last / previousClose - 1,
        volume,
        at: at.toISOString(),
      };
    },
  };
}

function simulateDays(symbol: string, lastClose: number, volatility: number, start: Date): PricePoint[] {
  const random = createRandom(`${symbol} daily`);
  const dailyVolatility = volatility / Math.sqrt(252);
  const path = [1];
  let trend = 0;
  for (let day = 1; day < historyDays; day += 1) {
    trend = trend * 0.94 + random.gaussian() * dailyVolatility * 0.05;
    path.push((path.at(-1) ?? 1) * (1 + trend + random.gaussian() * dailyVolatility));
  }
  const scale = lastClose / (path.at(-1) ?? 1);
  return path.map((level, index) => ({
    at: minutesBefore(start, (historyDays - index) * 24 * 60).toISOString(),
    price: roundToCents(level * scale),
  }));
}
