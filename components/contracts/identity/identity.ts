/** What a member of the desk is trusted with. */
export type Role = 'viewer' | 'trader' | 'risk-manager' | 'admin';

/** A member of the desk, or a service acting on its behalf. */
export interface User {
  id: string;
  name: string;
  role: Role;
}

/** Who is signed in, and who else can sign in on this desk. */
export interface SessionInfo {
  user: User;
  users: User[];
}
