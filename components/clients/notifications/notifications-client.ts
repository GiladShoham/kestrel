import type { ActivityEntry } from '@kestrel/contracts/events';
import { createHttpClient, type ClientOptions } from '@kestrel/lib/http-client';

export interface NotificationsClient {
  /** Recent desk activity, newest first. */
  list(): Promise<ActivityEntry[]>;
}

/** Creates a client for the notifications service. */
export function createNotificationsClient(options: ClientOptions): NotificationsClient {
  const http = createHttpClient(options);
  return { list: () => http.get('/') };
}
