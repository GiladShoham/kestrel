import { useState } from 'react';
import { isWorking, type Order } from '@kestrel/contracts/orders';
import { formatQuantity } from '@kestrel/lib/money';
import { Button } from '@kestrel/ui/button';
import { Dialog } from '@kestrel/ui/dialog';
import styles from './cancel-orders.module.css';

export interface CancelOrdersProps {
  /** Orders on the desk. Only working ones are counted and listed. */
  orders: Order[];
  /** Called once the user has confirmed. */
  onConfirm: () => void;
  isBusy?: boolean;
}

/** Cancels all working orders after showing which ones they are. */
export function CancelOrders({ orders, onConfirm, isBusy }: CancelOrdersProps) {
  const [isAsking, setIsAsking] = useState(false);
  const working = orders.filter(isWorking);
  const close = () => setIsAsking(false);

  function confirm() {
    onConfirm();
    close();
  }

  return (
    <>
      <Button size="small" disabled={working.length === 0} isBusy={isBusy} onClick={() => setIsAsking(true)}>
        Cancel all
      </Button>
      <Dialog title="Cancel all working orders?" isOpen={isAsking} onClose={close}>
        <ul className={styles.list}>
          {working.map(({ id, side, symbol, quantity, filledQuantity }) => (
            <li key={id}>
              {side === 'buy' ? 'Buy' : 'Sell'} {formatQuantity(quantity - filledQuantity)} {symbol}
            </li>
          ))}
        </ul>
        <p>What has already traded stays in your positions.</p>
        <div className={styles.actions}>
          <Button onClick={close}>Keep them</Button>
          <Button variant="primary" onClick={confirm}>
            Cancel all orders
          </Button>
        </div>
      </Dialog>
    </>
  );
}
