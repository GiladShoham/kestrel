export type StrategyKind = 'momentum' | 'mean-reversion' | 'breakout';

/** What people call each kind. */
export const strategyKindNames: Record<StrategyKind, string> = {
  momentum: 'Momentum',
  'mean-reversion': 'Mean reversion',
  breakout: 'Breakout',
};

export type StrategyStatus = 'running' | 'paused';

/** An automated strategy trading one instrument for the desk. */
export interface Strategy {
  id: string;
  name: string;
  description: string;
  kind: StrategyKind;
  symbol: string;
  status: StrategyStatus;
  /** Number of prices the signal looks back on. */
  lookback: number;
  /** Shares held when the strategy is long or short. */
  tradeSize: number;
  /** The marketplace template it was cloned from, if any. */
  templateId?: string;
}

/** How much a template swings compared with the others. */
export type TemplateRisk = 'low' | 'medium' | 'high';

/** A strategy anyone on the desk can start from. */
export interface StrategyTemplate {
  id: string;
  name: string;
  description: string;
  kind: StrategyKind;
  /** Suggested instrument. */
  symbol: string;
  lookback: number;
  tradeSize: number;
  risk: TemplateRisk;
  /** ISO 8601 timestamp. */
  publishedAt: string;
}

/** Settings for a strategy cloned from a template. */
export interface CloneRequest {
  name: string;
  symbol: string;
  lookback: number;
  tradeSize: number;
}

/** What to simulate. */
export interface BacktestRequest {
  kind: StrategyKind;
  symbol: string;
  lookback: number;
  tradeSize: number;
}

/** Profit of the simulation at the end of one day. */
export interface EquityPoint {
  /** ISO 8601 timestamp. */
  at: string;
  /** Cumulative profit in dollars, after fees. */
  profit: number;
}

/** Outcome of a backtest. Ratios are fractions: 0.05 is 5%. */
export interface BacktestReport {
  request: BacktestRequest;
  equity: EquityPoint[];
  /** Final profit in dollars, after fees. */
  profit: number;
  /** Profit as a fraction of the capital the position needed. */
  totalReturn: number;
  /** Largest fall from a peak, as a fraction of the same capital. */
  maxDrawdown: number;
  /** Annualised return divided by annualised volatility. */
  sharpe: number;
  /** Share of round trips that made money. */
  winRate: number;
  tradeCount: number;
}
