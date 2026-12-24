import type { User } from '@kestrel/contracts/identity';
import { expect, it } from 'vitest';
import { createServiceToken, createSessionToken, requireUser, SessionError } from './index';

const maya: User = { id: 'maya', name: 'Maya Levin', role: 'trader' };

it('returns the user it was created for', () => {
  expect(requireUser(`Bearer ${createSessionToken(maya)}`)).toEqual(maya);
});

it('names services', () => {
  expect(requireUser(`Bearer ${createServiceToken('strategies')}`).id).toBe('strategies');
});

it('refuses missing and forged tokens', () => {
  const [, signature] = createSessionToken(maya).split('.');
  const forged = Buffer.from(JSON.stringify({ ...maya, role: 'admin' })).toString('base64url');
  expect(() => requireUser(undefined)).toThrow(SessionError);
  expect(() => requireUser('Bearer nonsense')).toThrow(SessionError);
  expect(() => requireUser(`Bearer ${forged}.${signature}`)).toThrow(SessionError);
});
