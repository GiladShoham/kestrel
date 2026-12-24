import { HTTPException } from 'hono/http-exception';
import { afterEach, expect, it, vi } from 'vitest';
import { createServiceApp, serviceUrl } from './index';

afterEach(() => vi.unstubAllEnvs());

it('reports health', async () => {
  const response = await createServiceApp('orders').request('/health');
  expect(await response.json()).toEqual({ service: 'orders', ok: true });
});

it('keeps the status of known errors and hides nothing else behind it', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const app = createServiceApp('orders');
  app.get('/bad', () => {
    throw new HTTPException(400, { message: 'Quantity is missing' });
  });
  app.get('/broken', () => {
    throw new Error('boom');
  });
  const bad = await app.request('/bad');
  expect(bad.status).toBe(400);
  expect(await bad.json()).toEqual({ error: 'Quantity is missing' });
  expect((await app.request('/broken')).status).toBe(500);
});

it('lets the environment move a service', () => {
  expect(serviceUrl('market-data')).toBe('http://127.0.0.1:4711');
  vi.stubEnv('KESTREL_MARKET_DATA_PORT', '9000');
  expect(serviceUrl('market-data')).toBe('http://127.0.0.1:9000');
});
