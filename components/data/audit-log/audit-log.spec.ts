import { expect, it } from 'vitest';
import { createAuditLog } from './index';

it('stamps entries and lists the newest first', () => {
  const audit = createAuditLog();
  audit.record({ actor: 'maya', action: 'Trip kill switch', detail: 'Feed is stale' });
  audit.record({ actor: 'noa', action: 'Reset kill switch', detail: 'Feed is back' });
  const [latest, first] = audit.entries();
  expect(latest?.actor).toBe('noa');
  expect(first?.actor).toBe('maya');
  expect(first?.at).toMatch(/^\d{4}-/);
});
