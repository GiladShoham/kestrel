import type { HistoryResolution } from '@kestrel/contracts/market-data';
import { createServiceApp } from '@kestrel/lib/service-host';
import type { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { streamSSE } from 'hono/streaming';
import type { PriceFeed } from './price-feed';

const streamInterval = 1000;

/** Creates the HTTP app that serves quotes and price history from a feed. */
export function createMarketDataService(feed: PriceFeed): Hono {
  const app = createServiceApp('market-data');

  app.get('/quotes', (c) => c.json(feed.quotes()));

  app.get('/quotes/stream', (c) =>
    streamSSE(c, async (stream) => {
      while (!stream.aborted) {
        await stream.writeSSE({ data: JSON.stringify(feed.quotes()) });
        await stream.sleep(streamInterval);
      }
    }),
  );

  app.get('/history/:symbol', (c) => {
    const symbol = c.req.param('symbol');
    const history = feed.history(symbol, readResolution(c.req.query('resolution')));
    if (!history) throw new HTTPException(404, { message: `${symbol} is not traded here` });
    return c.json(history);
  });

  return app;
}

function readResolution(value = 'minute'): HistoryResolution {
  if (value === 'minute' || value === 'day') return value;
  throw new HTTPException(400, { message: 'Resolution must be minute or day' });
}
