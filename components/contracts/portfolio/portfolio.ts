/** Holding of one instrument in one book. */
export interface Position {
  /** Id of the strategy that owns the position, or `manual`. */
  book: string;
  symbol: string;
  /** Shares held. Negative when short. */
  quantity: number;
  averagePrice: number;
  /** Profit locked in by closing trades, before fees. */
  realisedPnl: number;
  /** Fees paid so far. */
  fees: number;
}

/** A position valued at the latest price. */
export interface MarkedPosition extends Position {
  lastPrice: number;
  /** Quantity times last price. Negative when short. */
  marketValue: number;
  /** Open profit at the latest price, before fees. */
  unrealisedPnl: number;
}

/** The whole desk at the latest prices. */
export interface PortfolioSummary {
  positions: MarkedPosition[];
  /** Realised plus unrealised profit, minus fees. */
  dayPnl: number;
  realisedPnl: number;
  unrealisedPnl: number;
  fees: number;
  /** Sum of the absolute net value per instrument. */
  grossExposure: number;
  /** Day P&L per book. */
  pnlByBook: Record<string, number>;
}

/** Desk P&L at one moment of the session. */
export interface PnlPoint {
  /** ISO 8601 timestamp. */
  at: string;
  pnl: number;
}
