import { useState } from 'react';
import { createOrdersClient } from '@kestrel/clients/orders';
import type { Order, OrderDraft, OrderEstimate } from '@kestrel/contracts/orders';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const client = createOrdersClient({ baseUrl: '/api/orders' });
const ordersKey = ['orders'];

export interface OrdersState {
  /** Newest first. */
  orders: Order[];
  cancel: (order: Order) => void;
  /** Cancels every working order on the desk. */
  cancelAll: () => void;
  isCancellingAll: boolean;
  /** Why the last cancel failed. */
  error?: string;
}

export interface OrderTicketState {
  draft: OrderDraft;
  setDraft: (draft: OrderDraft) => void;
  /** Expected cost of the draft, refreshed as prices move. */
  estimate?: OrderEstimate;
  submit: () => void;
  isSubmitting: boolean;
  /** The order that came out of the last submit. It may be rejected. */
  lastOrder?: Order;
  /** Why the last submit failed. */
  error?: string;
}

/** Orders of the session, refreshed every second. */
export function useOrders(): OrdersState {
  const queryClient = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ordersKey, queryFn: client.list, refetchInterval: 1000 });
  const cancel = useMutation({
    mutationFn: (order: Order) => client.cancel(order.id),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ordersKey }),
  });
  const cancelAll = useMutation({
    mutationFn: () => client.cancelAll(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ordersKey }),
  });
  return {
    orders: data,
    cancel: cancel.mutate,
    cancelAll: cancelAll.mutate,
    isCancellingAll: cancelAll.isPending,
    error: (cancel.error ?? cancelAll.error)?.message,
  };
}

/** State of an order ticket: the draft, its live estimate and sending it. */
export function useOrderTicket(initialSymbol: string): OrderTicketState {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<OrderDraft>({
    symbol: initialSymbol,
    side: 'buy',
    type: 'market',
    quantity: 100,
  });
  const isComplete = draft.quantity > 0 && (draft.type === 'market' || (draft.limitPrice ?? 0) > 0);

  const estimate = useQuery({
    queryKey: ['order-estimate', draft],
    queryFn: () => client.estimate(draft),
    enabled: isComplete,
    refetchInterval: 2000,
  });
  const place = useMutation({
    mutationFn: client.place,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ordersKey }),
  });

  return {
    draft,
    setDraft,
    estimate: isComplete ? estimate.data : undefined,
    submit: () => place.mutate(draft),
    isSubmitting: place.isPending,
    lastOrder: place.data,
    error: place.error?.message,
  };
}
