import { useState } from 'react';
import { isWorking, type Order } from '@kestrel/contracts/orders';
import { useOrders, useOrderTicket } from '@kestrel/hooks/use-orders';
import { useQuotes } from '@kestrel/hooks/use-quotes';
import { useRisk } from '@kestrel/hooks/use-risk';
import { useSession } from '@kestrel/hooks/use-session';
import { useStrategies } from '@kestrel/hooks/use-strategies';
import { Card } from '@kestrel/ui/card';
import { SelectField } from '@kestrel/ui/field';
import { CancelOrders } from '@kestrel/widgets/cancel-orders';
import { OrderBlotter } from '@kestrel/widgets/order-blotter';
import { OrderTicket } from '@kestrel/widgets/order-ticket';
import styles from './orders-page.module.css';

const filters: { value: string; label: string; emptyText: string; matches: (order: Order) => boolean }[] = [
  { value: 'all', label: 'All orders', emptyText: 'No orders yet today', matches: () => true },
  { value: 'working', label: 'Working', emptyText: 'No working orders', matches: isWorking },
  { value: 'manual', label: 'Manual', emptyText: 'No manual orders today', matches: (order) => !order.strategyId },
  { value: 'rejected', label: 'Rejected', emptyText: 'No rejected orders today', matches: (order) => order.status === 'rejected' },
];

/** Every order of the session, next to a ticket for a new one. */
export function OrdersPage() {
  const [filterValue, setFilterValue] = useState('all');
  const quotes = useQuotes();
  const { orders, cancel, cancelAll, isCancellingAll, error } = useOrders();
  const { draft, setDraft, submit, ...ticket } = useOrderTicket('ORCA');
  const { killSwitch } = useRisk();
  const { strategies } = useStrategies();
  const { reasonAgainst } = useSession();

  const filter = filters.find(({ value }) => value === filterValue);

  return (
    <div className={styles.page}>
      <Card
        title="Orders today"
        isFlush
        actions={
          <div className={styles.actions}>
            {!reasonAgainst('order:cancel') && (
              <CancelOrders orders={orders} onConfirm={cancelAll} isBusy={isCancellingAll} />
            )}
            <SelectField label="Show" isLabelHidden value={filterValue} options={filters} onChange={setFilterValue} />
          </div>
        }
      >
        {error && (
          <p className={styles.error} role="alert">
            Not cancelled: {error}
          </p>
        )}
        <OrderBlotter
          orders={orders.filter((order) => filter?.matches(order))}
          emptyText={filter?.emptyText}
          strategyNames={Object.fromEntries(strategies.map(({ id, name }) => [id, name]))}
          onCancel={reasonAgainst('order:cancel') ? undefined : cancel}
        />
      </Card>
      <Card title="New order">
        <OrderTicket
          {...ticket}
          quotes={quotes}
          draft={draft}
          onDraftChange={setDraft}
          onSubmit={submit}
          blockedReason={reasonAgainst('order:place') ?? (killSwitch.engaged ? 'The kill switch is on' : undefined)}
        />
      </Card>
    </div>
  );
}
