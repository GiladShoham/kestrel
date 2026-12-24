import { requireUser } from '@kestrel/access/session';
import type { SessionInfo } from '@kestrel/contracts/identity';
import { createUsersStore } from '@kestrel/data/users-store';
import { afterEach, expect, it, vi } from 'vitest';
import { createGateway } from './index';

afterEach(() => vi.unstubAllGlobals());

const gateway = createGateway({ users: createUsersStore(), upstreams: { orders: 'http://orders' } });
const cookieOf = (response: Response) => response.headers.get('set-cookie')?.split(';')[0] ?? '';

it('signs in the default trader and lets the browser switch user', async () => {
  const first = await gateway.request('/api/session');
  expect(((await first.json()) as SessionInfo).user.id).toBe('maya');
  expect(first.headers.get('set-cookie')).toContain('HttpOnly');

  const second = await gateway.request('/api/session', { method: 'POST', body: '{"userId":"noa"}' });
  const session = await gateway.request('/api/session', { headers: { cookie: cookieOf(second) } });
  expect(((await session.json()) as SessionInfo).user.role).toBe('risk-manager');
});

it('forwards a request with the caller as a bearer token', async () => {
  const upstream = vi.fn(async (_url: string, _init: RequestInit) => Response.json({ id: 'ord-1' }, { status: 201 }));
  vi.stubGlobal('fetch', upstream);
  const cookie = cookieOf(await gateway.request('/api/session'));
  const response = await gateway.request('/api/orders/?a=1', { method: 'POST', headers: { cookie }, body: '{"x":1}' });
  expect(response.status).toBe(201);
  const [url, init] = upstream.mock.calls[0]!;
  expect(url).toBe('http://orders/?a=1');
  expect(init.body).toBe('{"x":1}');
  expect(requireUser(new Headers(init.headers).get('authorization') ?? '').id).toBe('maya');
});

it('refuses strangers, unknown services and event deliveries', async () => {
  const cookie = cookieOf(await gateway.request('/api/session'));
  expect((await gateway.request('/api/orders/')).status).toBe(401);
  expect((await gateway.request('/api/nope/', { headers: { cookie } })).status).toBe(404);
  expect((await gateway.request('/api/orders/events', { method: 'POST', headers: { cookie } })).status).toBe(404);
});

it('says which service is down', async () => {
  vi.stubGlobal('fetch', () => Promise.reject(new Error('refused')));
  const cookie = cookieOf(await gateway.request('/api/session'));
  const response = await gateway.request('/api/orders/', { headers: { cookie } });
  expect(response.status).toBe(502);
  expect(await response.json()).toEqual({ error: 'The orders service is not answering' });
});
