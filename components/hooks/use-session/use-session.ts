import { can, type Action } from '@kestrel/access/permissions';
import { createSessionClient } from '@kestrel/clients/session';
import type { User } from '@kestrel/contracts/identity';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const client = createSessionClient({ baseUrl: '/api/session' });
const sessionKey = ['session'];

export interface SessionState {
  /** Undefined until the gateway answers. */
  user?: User;
  /** Everyone who can sign in on this desk. */
  users: User[];
  signIn: (userId: string) => void;
  /** Explains why the user may not do something. Undefined when they may. */
  reasonAgainst: (action: Action) => string | undefined;
}

/** The signed-in member of the desk and what their role allows. */
export function useSession(): SessionState {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: sessionKey, queryFn: client.get, staleTime: Infinity });
  const signIn = useMutation({
    mutationFn: client.signIn,
    onSuccess: (session) => queryClient.setQueryData(sessionKey, session),
  });

  return {
    user: data?.user,
    users: data?.users ?? [],
    signIn: signIn.mutate,
    reasonAgainst(action) {
      if (!data) return 'Signing in';
      return can(data.user, action) ? undefined : `Not available to a ${data.user.role.replace('-', ' ')}`;
    },
  };
}
