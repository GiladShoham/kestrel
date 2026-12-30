import type { OrderDraft, OrderEstimate } from '@kestrel/contracts/orders';
import { doCalc, formatFee, formatUsd } from '@kestrel/lib/order-helpers';
import styles from './order-ticket.module.css';

interface CostSummaryProps {
  side: OrderDraft['side'];
  estimate?: OrderEstimate;
}

/** What the draft would cost or bring in, with the fee on its own line. */
export function CostSummary({ side, estimate }: CostSummaryProps) {
  if (!estimate) return <p className={styles.pending}>The cost appears once the order is complete.</p>;

  const { notional, fee } = estimate;
  const { total, rate } = doCalc(side, notional, fee);
  return (
    <dl className={styles.estimate}>
      <dt>Order value</dt>
      <dd>{formatUsd(notional)}</dd>
      <dt>Estimated fee</dt>
      <dd>{formatFee(fee, rate)}</dd>
      <dt>{side === 'buy' ? 'You pay' : 'You receive'}</dt>
      <dd className={styles.total}>{formatUsd(total)}</dd>
    </dl>
  );
}
