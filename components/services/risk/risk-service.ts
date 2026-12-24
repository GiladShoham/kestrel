import { assertCan } from '@kestrel/access/permissions';
import { requireUser } from '@kestrel/access/session';
import type { PortfolioClient } from '@kestrel/clients/portfolio';
import type { DomainEvents } from '@kestrel/contracts/events';
import type { OrderDraft } from '@kestrel/contracts/orders';
import type { KillSwitchState, LimitUsageLevel, RiskLimitId, RiskStatus } from '@kestrel/contracts/risk';
import type { AuditLog } from '@kestrel/data/audit-log';
import { checkOrder, measureUsage } from '@kestrel/engine/risk-rules';
import type { EventBus } from '@kestrel/lib/event-bus';
import { formatMoney } from '@kestrel/lib/money';
import { createServiceApp } from '@kestrel/lib/service-host';
import type { Context, Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { defaultLimits } from './default-limits';

export interface RiskServiceDependencies {
  audit: AuditLog;
  portfolio: Pick<PortfolioClient, 'getSummary'>;
  bus: EventBus<DomainEvents>;
}

export interface RiskService {
  app: Hono;
  /** Measures the limits and announces each one whose level has changed. */
  watchLimits(): Promise<void>;
}

/** Creates the service that guards the desk: limits, pre-trade checks and the kill switch. */
export function createRiskService({ audit, portfolio, bus }: RiskServiceDependencies): RiskService {
  const app = createServiceApp('risk');
  const limits = structuredClone(defaultLimits);
  const lastLevels = new Map<RiskLimitId, LimitUsageLevel>();
  let killSwitch: KillSwitchState = { engaged: false };
  let largestOrder = 0;

  const readUsage = async () => measureUsage(limits, await portfolio.getSummary(), largestOrder);

  async function switchTo(engaged: boolean, c: Context) {
    const user = requireUser(c.req.header('authorization'));
    assertCan(user, engaged ? 'kill-switch:trip' : 'kill-switch:reset');
    const { reason } = await c.req.json<{ reason?: string }>();
    if (!reason?.trim()) throw new HTTPException(400, { message: 'Give a reason' });

    killSwitch = { engaged, reason: reason.trim(), changedBy: user.name, changedAt: new Date().toISOString() };
    audit.record({
      actor: user.name,
      action: engaged ? 'Tripped the kill switch' : 'Reset the kill switch',
      detail: reason.trim(),
    });
    void bus.publish('risk.kill-switch-changed', killSwitch);
    return c.json(killSwitch);
  }

  app.get('/status', async (c) => {
    const status: RiskStatus = { killSwitch, usage: await readUsage() };
    return c.json(status);
  });

  app.get('/audit', (c) => c.json(audit.entries()));

  app.post('/check', async (c) => {
    assertCan(requireUser(c.req.header('authorization')), 'order:place');
    const { draft, price } = await c.req.json<{ draft: OrderDraft; price: number }>();
    const summary = await portfolio.getSummary();
    const check = checkOrder(draft, price, { killSwitch, limits, portfolio: summary });
    if (check.allowed) largestOrder = Math.max(largestOrder, draft.quantity * price);
    return c.json(check);
  });

  app.post('/kill-switch/trip', (c) => switchTo(true, c));

  app.post('/kill-switch/reset', (c) => switchTo(false, c));

  app.patch('/limits/:id', async (c) => {
    const user = requireUser(c.req.header('authorization'));
    assertCan(user, 'risk:edit-limits');
    const limit = limits.find(({ id }) => id === c.req.param('id'));
    if (!limit) throw new HTTPException(404, { message: 'No such limit' });
    const { maximum } = await c.req.json<{ maximum: unknown }>();
    if (typeof maximum !== 'number' || !(maximum > 0)) {
      throw new HTTPException(400, { message: 'A limit must be above zero' });
    }
    audit.record({
      actor: user.name,
      action: `Changed ${limit.label.toLowerCase()} limit`,
      detail: `${formatMoney(limit.maximum)} to ${formatMoney(maximum)}`,
    });
    limit.maximum = maximum;
    return c.json(limit);
  });

  return {
    app,
    async watchLimits() {
      for (const usage of await readUsage()) {
        const { id } = usage.limit;
        if (usage.level === (lastLevels.get(id) ?? 'ok')) continue;
        lastLevels.set(id, usage.level);
        void bus.publish('risk.limit-usage-changed', usage);
      }
    },
  };
}
