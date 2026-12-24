import type { HistoryResolution, PricePoint, Quote } from '@kestrel/contracts/market-data';
import { createHttpClient, type ClientOptions } from '@kestrel/lib/http-client';

export interface MarketDataClient {
  getQuotes(): Promise<Quote[]>;
  /** Past prices of one instrument, oldest first. */
  getHistory(symbol: string, resolution: HistoryResolution): Promise<PricePoint[]>;
  /** Calls back with all quotes about once a second. Returns a function that stops it. Browser only. */
  streamQuotes(onQuotes: (quotes: Quote[]) => void): () => void;
}

/** Creates a client for the market data service. */
export function createMarketDataClient(options: ClientOptions): MarketDataClient {
  const http = createHttpClient(options);
  return {
    getQuotes: () => http.get('/quotes'),
    getHistory: (symbol, resolution) => http.get(`/history/${symbol}`, { resolution }),
    streamQuotes: (onQuotes) => http.stream('/quotes/stream', onQuotes),
  };
}
