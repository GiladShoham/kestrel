import { useEffect, useState } from 'react';
import { createMarketDataClient } from '@kestrel/clients/market-data';
import type { Quote } from '@kestrel/contracts/market-data';
import { useQuery } from '@tanstack/react-query';

const marketData = createMarketDataClient({ baseUrl: '/api/market-data' });

/** Live quotes of every instrument, about one update a second. Empty until the stream opens. */
export function useQuotes(): Quote[] {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  useEffect(() => marketData.streamQuotes(setQuotes), []);
  return quotes;
}

/** Prices of the session per symbol, one per minute, oldest first. */
export function usePriceHistory(symbols: string[]): Record<string, number[]> {
  const { data = {} } = useQuery({
    queryKey: ['price-history', symbols],
    queryFn: async () => {
      const series = await Promise.all(
        symbols.map(async (symbol) => {
          const points = await marketData.getHistory(symbol, 'minute');
          return [symbol, points.map(({ price }) => price)] as const;
        }),
      );
      return Object.fromEntries(series);
    },
    enabled: symbols.length > 0,
    refetchInterval: 60_000,
  });
  return data;
}
