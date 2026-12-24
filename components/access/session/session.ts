import { createHmac, timingSafeEqual } from 'node:crypto';
import type { User } from '@kestrel/contracts/identity';

const secret = process.env.KESTREL_SESSION_SECRET ?? 'kestrel-local-development';

/** Thrown when a request carries no valid session. Maps to HTTP 401. */
export class SessionError extends Error {
  readonly status = 401;

  constructor() {
    super('Sign in first');
    this.name = 'SessionError';
  }
}

/** Creates a signed token that names a user. */
export function createSessionToken(user: User): string {
  const payload = Buffer.from(JSON.stringify(user)).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

/** Creates the token a service uses to call other services. */
export function createServiceToken(service: string): string {
  return createSessionToken({ id: service, name: `${service} service`, role: 'admin' });
}

/** Returns the user named by an `Authorization: Bearer` header. Throws a `SessionError` when it is missing or forged. */
export function requireUser(authorization: string | undefined): User {
  const [payload, signature] = authorization?.replace(/^Bearer /, '').split('.') ?? [];
  if (!payload || !signature || !matches(signature, sign(payload))) throw new SessionError();
  return JSON.parse(Buffer.from(payload, 'base64url').toString()) as User;
}

function sign(payload: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

function matches(actual: string, expected: string): boolean {
  const [a, b] = [Buffer.from(actual), Buffer.from(expected)];
  return a.length === b.length && timingSafeEqual(a, b);
}
