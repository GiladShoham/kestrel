import type { PricePoint, Quote } from '@kestrel/contracts/market-data';
import { expect, it } from 'vitest';
import { createMarketDataService, createPriceFeed } from './index';

const now = new Date('2026-03-04T14:00:00Z');
const setUp = () => {
  const feed = createPriceFeed(now);
  return { feed, app: createMarketDataService(feed) };
};

it('starts with the same prices every time', () => {
  expect(createPriceFeed(now).quotes()).toEqual(createPriceFeed(now).quotes());
});

it('quotes a bid under the ask and moves with each tick', async () => {
  const { app, feed } = setUp();
  const read = async () => (await (await app.request('/quotes')).json()) as Quote[];
  const before = await read();
  expect(before.every((quote) => quote.bid < quote.ask)).toBe(true);
  feed.tick(new Date(now.getTime() + 1000));
  expect(await read()).not.toEqual(before);
});

it('serves history that ends at the previous close', async () => {
  const { app } = setUp();
  const history = (await (await app.request('/history/ORCA?resolution=day')).json()) as PricePoint[];
  expect(history).toHaveLength(260);
  expect(history.at(-1)?.price).toBe(182.4);
});

it('refuses unknown symbols and resolutions', async () => {
  const { app } = setUp();
  expect((await app.request('/history/NOPE')).status).toBe(404);
  expect((await app.request('/history/ORCA?resolution=week')).status).toBe(400);
});

it('streams quotes', async () => {
  const response = await setUp().app.request('/quotes/stream');
  expect(response.headers.get('content-type')).toContain('text/event-stream');
  const reader = response.body?.getReader();
  const chunk = await reader?.read();
  await reader?.cancel();
  expect(new TextDecoder().decode(chunk?.value)).toMatch(/^data: \[/);
});
