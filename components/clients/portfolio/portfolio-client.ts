import type { PnlPoint, PortfolioSummary } from '@kestrel/contracts/portfolio';
import { createHttpClient, type ClientOptions } from '@kestrel/lib/http-client';

export interface PortfolioClient {
  /** Positions and totals at the latest prices. */
  getSummary(): Promise<PortfolioSummary>;
  /** Desk P&L through the session, oldest first. */
  getPnlHistory(): Promise<PnlPoint[]>;
}

/** Creates a client for the portfolio service. */
export function createPortfolioClient(options: ClientOptions): PortfolioClient {
  const http = createHttpClient(options);
  return {
    getSummary: () => http.get('/summary'),
    getPnlHistory: () => http.get('/pnl'),
  };
}
