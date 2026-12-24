import type { SessionInfo } from '@kestrel/contracts/identity';
import { createHttpClient, type ClientOptions } from '@kestrel/lib/http-client';

export interface SessionClient {
  /** Who is signed in. The first call of a browser signs in the desk's default trader. */
  get(): Promise<SessionInfo>;
  /** Switches to another member of the desk. */
  signIn(userId: string): Promise<SessionInfo>;
}

/** Creates a client for the session endpoints of the gateway. */
export function createSessionClient(options: ClientOptions): SessionClient {
  const http = createHttpClient(options);
  return {
    get: () => http.get(''),
    signIn: (userId) => http.post('', { userId }),
  };
}
