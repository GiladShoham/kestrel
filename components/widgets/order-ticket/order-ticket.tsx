import type { FormEvent } from 'react';
import type { Quote } from '@kestrel/contracts/market-data';
import type { Order, OrderDraft, OrderEstimate, OrderType } from '@kestrel/contracts/orders';
import { formatMoney, formatPrice, formatQuantity } from '@kestrel/lib/money';
import { Button } from '@kestrel/ui/button';
import { SelectField, TextField } from '@kestrel/ui/field';
import styles from './order-ticket.module.css';
import { PriceKeys } from './price-keys';
import { TicketResult } from './ticket-result';

export interface OrderTicketProps {
  quotes: Quote[];
  draft: OrderDraft;
  onDraftChange: (draft: OrderDraft) => void;
  /** Expected cost of the draft. */
  estimate?: OrderEstimate;
  onSubmit: () => void;
  isSubmitting?: boolean;
  /** Disables sending and says why. */
  blockedReason?: string;
  /** Outcome of the last order sent from this ticket. */
  lastOrder?: Order;
  /** Why the last order could not be sent. */
  error?: string;
}

const typeOptions = [
  { value: 'market', label: 'Market' },
  { value: 'limit', label: 'Limit' },
];

/** Form for a manual order. Pick a side by pressing the price to trade at. */
export function OrderTicket({
  quotes,
  draft,
  onDraftChange,
  estimate,
  onSubmit,
  isSubmitting,
  blockedReason,
  lastOrder,
  error,
}: OrderTicketProps) {
  const quote = quotes.find(({ symbol }) => symbol === draft.symbol);
  const isLimit = draft.type === 'limit';
  const isComplete = draft.quantity > 0 && (!isLimit || (draft.limitPrice ?? 0) > 0);
  const change = (changes: Partial<OrderDraft>) => onDraftChange({ ...draft, ...changes });

  function changeType(type: OrderType) {
    change({ type, limitPrice: type === 'limit' ? quote?.last : undefined });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (isComplete) onSubmit();
  }

  return (
    <form className={styles.ticket} onSubmit={submit}>
      <SelectField
        label="Instrument"
        value={draft.symbol}
        options={quotes.map(({ symbol, name }) => ({ value: symbol, label: `${symbol}  ${name}` }))}
        onChange={(symbol) => change({ symbol, type: 'market', limitPrice: undefined })}
      />
      <PriceKeys quote={quote} side={draft.side} onSideChange={(side) => change({ side })} />
      <div className={styles.row}>
        <TextField
          label="Quantity"
          type="number"
          min={1}
          step={1}
          value={draft.quantity || ''}
          onChange={(value) => change({ quantity: Math.trunc(Number(value)) })}
        />
        <SelectField
          label="Type"
          value={draft.type}
          options={typeOptions}
          onChange={(type) => changeType(type as OrderType)}
        />
      </div>
      {isLimit && (
        <TextField
          label="Limit price"
          type="number"
          min={0.01}
          step={0.01}
          value={draft.limitPrice ?? ''}
          onChange={(value) => change({ limitPrice: value === '' ? undefined : Number(value) })}
          hint={draft.side === 'buy' ? 'Buys at this price or lower' : 'Sells at this price or higher'}
        />
      )}
      <dl className={styles.estimate}>
        <dt>Order value</dt>
        <dd>{estimate ? formatMoney(estimate.notional) : 'Not yet known'}</dd>
        <dt>Estimated fee</dt>
        <dd>{estimate ? `$${formatPrice(estimate.fee)}` : 'Not yet known'}</dd>
      </dl>
      <Button
        type="submit"
        size="large"
        variant={draft.side}
        isBusy={isSubmitting}
        disabled={!isComplete || blockedReason !== undefined}
      >
        {draft.side === 'buy' ? 'Buy' : 'Sell'} {formatQuantity(draft.quantity)} {draft.symbol}
      </Button>
      <TicketResult blockedReason={blockedReason} error={error} order={lastOrder} />
    </form>
  );
}
