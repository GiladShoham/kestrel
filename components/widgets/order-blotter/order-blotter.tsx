import { isWorking, type Order, type OrderStatus } from '@kestrel/contracts/orders';
import { formatPrice, formatQuantity } from '@kestrel/lib/money';
import { formatTime } from '@kestrel/lib/time';
import { Badge, type BadgeTone } from '@kestrel/ui/badge';
import { Button } from '@kestrel/ui/button';
import { DataTable, type DataTableColumn } from '@kestrel/ui/data-table';
import { Delta } from '@kestrel/ui/delta';

export interface OrderBlotterProps {
  orders: Order[];
  /** Adds a cancel button to working orders. Leave it out for people who may not cancel. */
  onCancel?: (order: Order) => void;
  /** Name of each strategy by id. Orders without a strategy show as manual. */
  strategyNames?: Record<string, string>;
  /** Scrolls beyond this height in pixels. */
  maxHeight?: number;
  /** Defaults to "No orders yet today". */
  emptyText?: string;
}

const statuses: Record<OrderStatus, { label: string; tone: BadgeTone }> = {
  open: { label: 'Working', tone: 'active' },
  'partially-filled': { label: 'Partly filled', tone: 'active' },
  filled: { label: 'Filled', tone: 'positive' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
  rejected: { label: 'Rejected', tone: 'negative' },
};

/** The desk's orders with their status and fills. */
export function OrderBlotter({
  orders,
  onCancel,
  strategyNames = {},
  maxHeight,
  emptyText = 'No orders yet today',
}: OrderBlotterProps) {
  const columns: DataTableColumn<Order>[] = [
    {
      id: 'time',
      header: 'Time',
      sortBy: (order) => order.placedAt,
      cell: (order) => formatTime(order.placedAt),
    },
    {
      id: 'symbol',
      header: 'Instrument',
      sortBy: (order) => order.symbol,
      cell: (order) => <strong>{order.symbol}</strong>,
    },
    {
      id: 'side',
      header: 'Side',
      sortBy: (order) => order.side,
      cell: ({ side }) => <Delta value={side === 'buy' ? 1 : -1}>{side === 'buy' ? 'Buy' : 'Sell'}</Delta>,
    },
    {
      id: 'filled',
      header: 'Filled',
      align: 'end',
      sortBy: (order) => order.quantity,
      cell: (order) => `${formatQuantity(order.filledQuantity)} / ${formatQuantity(order.quantity)}`,
    },
    {
      id: 'price',
      header: 'Order price',
      align: 'end',
      isOptional: true,
      cell: ({ limitPrice }) => (limitPrice === undefined ? 'Market' : formatPrice(limitPrice)),
    },
    {
      id: 'average',
      header: 'Average fill',
      align: 'end',
      cell: ({ averagePrice }) => (averagePrice === undefined ? '' : formatPrice(averagePrice)),
    },
    {
      id: 'source',
      header: 'Source',
      isOptional: true,
      sortBy: (order) => order.strategyId ?? '',
      cell: ({ strategyId }) => (strategyId ? (strategyNames[strategyId] ?? strategyId) : 'Manual'),
    },
    {
      id: 'status',
      header: 'Status',
      sortBy: (order) => order.status,
      cell: ({ status, rejectReason }) => (
        <span title={rejectReason}>
          <Badge tone={statuses[status].tone}>{statuses[status].label}</Badge>
        </span>
      ),
    },
  ];

  if (onCancel) {
    columns.push({
      id: 'cancel',
      header: '',
      align: 'end',
      cell: (order) =>
        isWorking(order) && (
          <Button variant="quiet" size="small" onClick={() => onCancel(order)} aria-label={`Cancel ${order.symbol} order`}>
            Cancel
          </Button>
        ),
    });
  }

  return (
    <DataTable
      label="Orders"
      columns={columns}
      rows={orders}
      getRowKey={(order) => order.id}
      emptyText={emptyText}
      maxHeight={maxHeight}
    />
  );
}
