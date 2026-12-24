import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';

const defaultPorts = {
  gateway: 4710,
  'market-data': 4711,
  strategies: 4712,
  orders: 4713,
  risk: 4714,
  portfolio: 4715,
  notifications: 4716,
};

export type ServiceName = keyof typeof defaultPorts;

/** Address of a service on this machine. `KESTREL_<NAME>_PORT` overrides the default port. */
export function serviceUrl(name: ServiceName): string {
  return `http://127.0.0.1:${servicePort(name)}`;
}

/** Creates a Hono app with a health check and JSON errors. An error with a `status` keeps it, others become a 500. */
export function createServiceApp(name: ServiceName): Hono {
  const app = new Hono();
  app.get('/health', (c) => c.json({ service: name, ok: true }));
  app.notFound((c) => c.json({ error: `${name} has no ${c.req.method} ${c.req.path}` }, 404));
  app.onError((error, c) => {
    const status = 'status' in error ? (error.status as ContentfulStatusCode) : 500;
    if (status >= 500) console.error(error);
    return c.json({ error: error.message }, status);
  });
  return app;
}

/** Serves an app on the port of the service. */
export function startService(name: ServiceName, app: Hono): void {
  const port = servicePort(name);
  serve({ fetch: app.fetch, port, hostname: '127.0.0.1' }, () => console.log(`${name} listening on ${port}`));
}

/** Repeats a task for the life of the process. Waits for each run to end, and logs failures instead of stopping. */
export function runEvery(milliseconds: number, task: () => void | Promise<void>): void {
  const run = async () => {
    try {
      await task();
    } catch (error) {
      console.warn(`Will retry: ${error instanceof Error ? error.message : error}`);
    }
    setTimeout(run, milliseconds);
  };
  void run();
}

function servicePort(name: ServiceName): number {
  const variable = `KESTREL_${name.toUpperCase().replaceAll('-', '_')}_PORT`;
  return Number(process.env[variable] ?? defaultPorts[name]);
}
