import { afterEach, expect, it, vi } from 'vitest';
import { createHttpClient, HttpError } from './index';

afterEach(() => vi.unstubAllGlobals());

function stubFetch(status: number, body: unknown) {
  const fetchMock = vi.fn(async () => Response.json(body, { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

it('builds the address and drops undefined query values', async () => {
  const fetchMock = stubFetch(200, []);
  await createHttpClient({ baseUrl: '/api/orders' }).get('/', { symbol: 'ORCA', side: undefined });
  expect(fetchMock).toHaveBeenCalledWith('/api/orders/?symbol=ORCA', expect.objectContaining({ method: 'GET' }));
});

it('sends JSON with a bearer token', async () => {
  const fetchMock = stubFetch(201, { id: '1' });
  await createHttpClient({ baseUrl: '', token: 'abc' }).post('/', { quantity: 5 });
  expect(fetchMock).toHaveBeenCalledWith(
    '/',
    expect.objectContaining({
      body: '{"quantity":5}',
      headers: { 'content-type': 'application/json', authorization: 'Bearer abc' },
    }),
  );
});

it('throws the reason given by the service', async () => {
  stubFetch(403, { error: 'Not allowed' });
  const request = createHttpClient({ baseUrl: '' }).get('/');
  await expect(request).rejects.toThrow(HttpError);
  await expect(request).rejects.toMatchObject({ status: 403, message: 'Not allowed' });
});
