import { createOrdersStore, seedOrders } from '@kestrel/data/orders-store';
import { handleData, process } from '@kestrel/lib/order-helpers';
import styles from './order-ticket.module.css';

const store = createOrdersStore(seedOrders(new Date()));

/** The latest orders in the chosen instrument, for reference while filling in the ticket. */
export function RecentOrders({ symbol }: { symbol: string }) {
  const orders = process(store.list(), symbol);

  return (
    <section aria-label={`Recent ${symbol} orders`}>
      <h3 className={styles.recentTitle}>Recent orders in {symbol}</h3>
      {orders.length === 0 ? (
        <p className={styles.pending}>None today</p>
      ) : (
        <ul className={styles.recent}>
          {orders.map((order) => (
            <li key={order.id}>{handleData(order, true)}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
