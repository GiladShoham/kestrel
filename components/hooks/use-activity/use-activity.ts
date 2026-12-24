import { createNotificationsClient } from '@kestrel/clients/notifications';
import type { ActivityEntry } from '@kestrel/contracts/events';
import { useQuery } from '@tanstack/react-query';

const client = createNotificationsClient({ baseUrl: '/api/notifications' });

/** Recent desk activity, newest first, refreshed every two seconds. */
export function useActivity(): ActivityEntry[] {
  const { data = [] } = useQuery({ queryKey: ['activity'], queryFn: client.list, refetchInterval: 2000 });
  return data;
}
