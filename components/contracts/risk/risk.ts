export type RiskLimitId = 'order-value' | 'position-value' | 'gross-exposure' | 'daily-loss';

/** A ceiling set by the risk team. */
export interface RiskLimit {
  id: RiskLimitId;
  label: string;
  /** Ceiling in dollars. */
  maximum: number;
}

/** `warning` starts at 80% of the limit, `breached` at 100%. */
export type LimitUsageLevel = 'ok' | 'warning' | 'breached';

/** How much of a limit the desk is using now. */
export interface LimitUsage {
  limit: RiskLimit;
  /** Dollars used. */
  used: number;
  /** `used` as a percentage of the maximum: 84 is 84%. Goes above 100 when breached. */
  utilisation: number;
  level: LimitUsageLevel;
}

/** While `engaged`, the desk accepts no orders and runs no strategies. */
export interface KillSwitchState {
  engaged: boolean;
  reason?: string;
  changedBy?: string;
  /** ISO 8601 timestamp of the last change. */
  changedAt?: string;
}

/** Everything the desk needs to judge its risk at a glance. */
export interface RiskStatus {
  killSwitch: KillSwitchState;
  usage: LimitUsage[];
}

/** One rule an order would break. */
export interface RiskViolation {
  rule: RiskLimitId | 'kill-switch';
  message: string;
}

/** Answer to a pre-trade check. */
export interface RiskCheck {
  allowed: boolean;
  violations: RiskViolation[];
}

/** A record of who changed the desk's safety settings. */
export interface AuditEntry {
  id: string;
  /** ISO 8601 timestamp. */
  at: string;
  actor: string;
  action: string;
  detail: string;
}
