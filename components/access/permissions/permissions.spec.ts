import type { Role, User } from '@kestrel/contracts/identity';
import { expect, it } from 'vitest';
import { assertCan, can, PermissionError } from './index';

const as = (role: Role): User => ({ id: role, name: role, role });

it('lets viewers change nothing', () => {
  expect(can(as('viewer'), 'order:place')).toBe(false);
  expect(can(as('viewer'), 'kill-switch:trip')).toBe(false);
});

it('lets traders stop the desk but not restart it', () => {
  expect(can(as('trader'), 'kill-switch:trip')).toBe(true);
  expect(can(as('trader'), 'kill-switch:reset')).toBe(false);
});

it('keeps risk managers from trading', () => {
  expect(can(as('risk-manager'), 'risk:edit-limits')).toBe(true);
  expect(can(as('risk-manager'), 'order:place')).toBe(false);
});

it('lets only trading roles add strategies', () => {
  const roles: Role[] = ['viewer', 'trader', 'risk-manager', 'admin'];
  expect(roles.filter((role) => can(as(role), 'strategy:create'))).toEqual(['trader', 'admin']);
});

it('throws an error that maps to 403', () => {
  expect(() => assertCan(as('admin'), 'order:place')).not.toThrow();
  expect(() => assertCan(as('viewer'), 'order:place')).toThrow(PermissionError);
  expect(() => assertCan(as('viewer'), 'order:place')).toThrow(expect.objectContaining({ status: 403 }));
});
