// @vitest-environment jsdom
import type { Order } from '@kestrel/contracts/orders';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, expect, it, vi } from 'vitest';
import { CancelOrders } from './index';

beforeAll(() => {
  // jsdom has no modal dialogs, so open and close them by attribute.
  HTMLDialogElement.prototype.showModal = function show() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
});

const working = { id: '1', symbol: 'DUNE', side: 'buy', quantity: 400, filledQuantity: 100, status: 'open' } as Order;
const filled = { ...working, id: '2', symbol: 'ORCA', status: 'filled' } as Order;

it('lists the working orders and asks before cancelling', async () => {
  const onConfirm = vi.fn();
  render(<CancelOrders orders={[working, filled]} onConfirm={onConfirm} />);
  await userEvent.click(screen.getByRole('button', { name: 'Cancel all' }));
  expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Buy 300 DUNE']);
  expect(onConfirm).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('button', { name: 'Cancel all orders' }));
  expect(onConfirm).toHaveBeenCalledOnce();
});

it('is disabled when nothing is working', () => {
  render(<CancelOrders orders={[filled]} onConfirm={vi.fn()} />);
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Cancel all' }).disabled).toBe(true);
});
