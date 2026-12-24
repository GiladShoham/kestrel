import { createSessionToken, requireUser } from '@kestrel/access/session';
import type { SessionInfo, User } from '@kestrel/contracts/identity';
import type { UsersStore } from '@kestrel/data/users-store';
import { createServiceApp } from '@kestrel/lib/service-host';
import type { Context, Hono } from 'hono';
import { getCookie, setCookie } from 'hono/cookie';
import { HTTPException } from 'hono/http-exception';

export interface GatewayOptions {
  users: UsersStore;
  /** Address of each service, by the name it has under `/api`. */
  upstreams: Record<string, string>;
}

const sessionCookie = 'kestrel_session';
const defaultUserId = 'maya';

/** Creates the only app the browser talks to. It signs people in and forwards `/api/<service>/*`. */
export function createGateway({ users, upstreams }: GatewayOptions): Hono {
  const app = createServiceApp('gateway');

  function signIn(c: Context, userId: string): User {
    const user = users.get(userId);
    if (!user) throw new HTTPException(404, { message: 'No such user' });
    setCookie(c, sessionCookie, createSessionToken(user), { httpOnly: true, sameSite: 'Strict', path: '/' });
    return user;
  }

  function currentUser(c: Context): User {
    try {
      return requireUser(getCookie(c, sessionCookie));
    } catch {
      // Stands in for single sign-on: a browser without a valid session becomes the default trader.
      return signIn(c, defaultUserId);
    }
  }

  const describe = (user: User): SessionInfo => ({ user, users: users.list() });

  app.get('/api/session', (c) => c.json(describe(currentUser(c))));

  app.post('/api/session', async (c) => {
    const { userId } = await c.req.json<{ userId: string }>();
    return c.json(describe(signIn(c, userId)));
  });

  app.all('/api/:service/*', async (c) => {
    const service = c.req.param('service');
    const upstream = upstreams[service];
    const path = c.req.path.slice(`/api/${service}`.length);
    if (!upstream || path.startsWith('/events')) return c.notFound();

    const token = getCookie(c, sessionCookie);
    requireUser(token);
    const request = c.req.raw;
    const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
    try {
      const response = await fetch(upstream + path + new URL(request.url).search, {
        method: request.method,
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
        body: hasBody ? await request.text() : undefined,
        signal: request.signal,
      });
      return new Response(response.body, response);
    } catch {
      throw new HTTPException(502, { message: `The ${service} service is not answering` });
    }
  });

  return app;
}
