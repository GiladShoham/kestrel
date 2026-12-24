import type { User } from '@kestrel/contracts/identity';
import { createTable } from '@kestrel/data/in-memory-db';

/** The people who work on the desk. */
export interface UsersStore {
  list(): User[];
  get(id: string): User | undefined;
}

const deskMembers: User[] = [
  { id: 'maya', name: 'Maya Levin', role: 'trader' },
  { id: 'omer', name: 'Omer Katz', role: 'trader' },
  { id: 'noa', name: 'Noa Barak', role: 'risk-manager' },
  { id: 'daniel', name: 'Daniel Stern', role: 'viewer' },
  { id: 'tamar', name: 'Tamar Azulay', role: 'admin' },
];

/** Creates the directory of desk members. */
export function createUsersStore(): UsersStore {
  const { all, get } = createTable<User>({ keyOf: (user) => user.id, seed: deskMembers });
  return { list: all, get };
}
