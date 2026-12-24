import type { OrderDraft } from '@kestrel/contracts/orders';
import type { AuditEntry, KillSwitchState, RiskCheck, RiskLimit, RiskLimitId, RiskStatus } from '@kestrel/contracts/risk';
import { createHttpClient, type ClientOptions } from '@kestrel/lib/http-client';

export interface RiskClient {
  getStatus(): Promise<RiskStatus>;
  /** Pre-trade check of an order at an expected price. */
  checkOrder(draft: OrderDraft, price: number): Promise<RiskCheck>;
  /** Stops all trading on the desk. */
  tripKillSwitch(reason: string): Promise<KillSwitchState>;
  /** Allows trading again. */
  resetKillSwitch(reason: string): Promise<KillSwitchState>;
  /** Changes the ceiling of a limit, in dollars. */
  updateLimit(id: RiskLimitId, maximum: number): Promise<RiskLimit>;
  /** Changes to limits and the kill switch, newest first. */
  getAudit(): Promise<AuditEntry[]>;
}

/** Creates a client for the risk service. */
export function createRiskClient(options: ClientOptions): RiskClient {
  const http = createHttpClient(options);
  return {
    getStatus: () => http.get('/status'),
    checkOrder: (draft, price) => http.post('/check', { draft, price }),
    tripKillSwitch: (reason) => http.post('/kill-switch/trip', { reason }),
    resetKillSwitch: (reason) => http.post('/kill-switch/reset', { reason }),
    updateLimit: (id, maximum) => http.patch(`/limits/${id}`, { maximum }),
    getAudit: () => http.get('/audit'),
  };
}
