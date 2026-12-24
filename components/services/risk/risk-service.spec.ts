import { createSessionToken } from '@kestrel/access/session';
import type { DomainEvents } from '@kestrel/contracts/events';
import type { Role } from '@kestrel/contracts/identity';
import type { PortfolioSummary } from '@kestrel/contracts/portfolio';
import type { AuditEntry, RiskStatus } from '@kestrel/contracts/risk';
import { createAuditLog } from '@kestrel/data/audit-log';
import { createEventBus } from '@kestrel/lib/event-bus';
import { expect, it, vi } from 'vitest';
import { createRiskService } from './index';

const emptyPortfolio: PortfolioSummary = {
  positions: [],
  dayPnl: 0,
  realisedPnl: 0,
  unrealisedPnl: 0,
  fees: 0,
  grossExposure: 0,
  pnlByBook: {},
};

function setUp() {
  const summary = { ...emptyPortfolio };
  const bus = createEventBus<DomainEvents>();
  const service = createRiskService({
    audit: createAuditLog(),
    bus,
    portfolio: { getSummary: async () => summary },
  });
  const send = (method: string, path: string, body: unknown, role: Role) =>
    service.app.request(path, {
      method,
      headers: { authorization: `Bearer ${createSessionToken({ id: role, name: role, role })}` },
      body: JSON.stringify(body),
    });
  const read = async <Result>(path: string) => (await (await service.app.request(path)).json()) as Result;
  return { ...service, bus, summary, send, read };
}

const order = { draft: { symbol: 'ORCA', side: 'buy', type: 'market', quantity: 10 }, price: 100 };

it('stops orders once the kill switch is on, and records who did it', async () => {
  const { send, read, bus } = setUp();
  const onChange = vi.fn();
  bus.subscribe('risk.kill-switch-changed', onChange);
  expect(await (await send('POST', '/check', order, 'trader')).json()).toMatchObject({ allowed: true });

  await send('POST', '/kill-switch/trip', { reason: 'Feed is stale' }, 'trader');
  expect(await (await send('POST', '/check', order, 'trader')).json()).toMatchObject({ allowed: false });
  expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ engaged: true, reason: 'Feed is stale' }));
  expect((await read<AuditEntry[]>('/audit'))[0]).toMatchObject({ actor: 'trader', detail: 'Feed is stale' });
});

it('lets only risk staff reset the switch', async () => {
  const { send, read } = setUp();
  await send('POST', '/kill-switch/trip', { reason: 'Test' }, 'trader');
  expect((await send('POST', '/kill-switch/reset', { reason: 'Go' }, 'trader')).status).toBe(403);
  expect((await read<RiskStatus>('/status')).killSwitch.engaged).toBe(true);
  expect((await send('POST', '/kill-switch/reset', { reason: 'Go' }, 'risk-manager')).status).toBe(200);
  expect((await read<RiskStatus>('/status')).killSwitch.engaged).toBe(false);
});

it('asks for a reason', async () => {
  const { send } = setUp();
  expect((await send('POST', '/kill-switch/trip', { reason: ' ' }, 'trader')).status).toBe(400);
});

it('changes limits with permission and leaves a trace', async () => {
  const { send, read } = setUp();
  expect((await send('PATCH', '/limits/order-value', { maximum: 500 }, 'trader')).status).toBe(403);
  expect((await send('PATCH', '/limits/order-value', { maximum: -1 }, 'risk-manager')).status).toBe(400);
  expect((await send('PATCH', '/limits/nope', { maximum: 500 }, 'risk-manager')).status).toBe(404);
  expect((await send('PATCH', '/limits/order-value', { maximum: 500 }, 'risk-manager')).status).toBe(200);
  expect(await (await send('POST', '/check', order, 'trader')).json()).toMatchObject({ allowed: false });
  expect(await read<AuditEntry[]>('/audit')).toMatchObject([{ detail: '$150,000 to $500' }]);
});

it('announces a breach once until it recovers', async () => {
  const { bus, summary, watchLimits } = setUp();
  const onBreach = vi.fn();
  bus.subscribe('risk.limit-breached', onBreach);
  summary.dayPnl = -12_000;
  await watchLimits();
  await watchLimits();
  expect(onBreach).toHaveBeenCalledOnce();
  summary.dayPnl = 0;
  await watchLimits();
  summary.dayPnl = -12_000;
  await watchLimits();
  expect(onBreach).toHaveBeenCalledTimes(2);
});
