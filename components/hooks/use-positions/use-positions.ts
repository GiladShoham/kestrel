import { createPortfolioClient } from '@kestrel/clients/portfolio';
import type { PnlPoint, PortfolioSummary } from '@kestrel/contracts/portfolio';
import { useQuery } from '@tanstack/react-query';

const client = createPortfolioClient({ baseUrl: '/api/portfolio' });

export interface PositionsState {
  /** Undefined until the first answer. */
  summary?: PortfolioSummary;
  /** Desk P&L through the session, oldest first. */
  pnlHistory: PnlPoint[];
}

/** Positions and P&L of the desk. Totals refresh every second, the history every five. */
export function usePositions(): PositionsState {
  const summary = useQuery({ queryKey: ['portfolio'], queryFn: client.getSummary, refetchInterval: 1000 });
  const history = useQuery({ queryKey: ['pnl-history'], queryFn: client.getPnlHistory, refetchInterval: 5000 });
  return { summary: summary.data, pnlHistory: history.data ?? [] };
}
