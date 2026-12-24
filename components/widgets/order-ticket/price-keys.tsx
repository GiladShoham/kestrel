import type { Quote } from '@kestrel/contracts/market-data';
import type { OrderSide } from '@kestrel/contracts/orders';
import { formatPrice, formatQuantity } from '@kestrel/lib/money';
import styles from './order-ticket.module.css';

interface PriceKeysProps {
  quote?: Quote;
  side: OrderSide;
  onSideChange: (side: OrderSide) => void;
}

/** The bid and the ask as two large keys that choose the side. */
export function PriceKeys({ quote, side, onSideChange }: PriceKeysProps) {
  const keys = [
    { side: 'sell', label: 'Sell at bid', price: quote?.bid, size: quote?.bidSize },
    { side: 'buy', label: 'Buy at ask', price: quote?.ask, size: quote?.askSize },
  ] as const;

  return (
    <div className={styles.keys} role="group" aria-label="Side">
      {keys.map((key) => (
        <button
          key={key.side}
          type="button"
          className={`${styles.key} ${styles[key.side]}`}
          aria-pressed={side === key.side}
          onClick={() => onSideChange(key.side)}
        >
          <span>{key.label}</span>
          <strong className={styles.price}>{key.price === undefined ? '...' : formatPrice(key.price)}</strong>
          <span className={styles.size}>{key.size === undefined ? '' : `${formatQuantity(key.size)} shares`}</span>
        </button>
      ))}
    </div>
  );
}
