// @vitest-environment jsdom
import type { Order } from '@kestrel/contracts/orders';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { OrderBlotter } from './index';

const order = (overrides: Partial<Order>): Order => ({
  id: '1',
  symbol: 'ORCA',
  side: 'buy',
  type: 'market',
  quantity: 100,
  filledQuantity: 0,
  status: 'open',
  fills: [],
  placedBy: 'maya',
  placedAt: '2026-03-04T10:00:00Z',
  ...overrides,
});
const orders = [order({}), order({ id: '2', symbol: 'VELA', status: 'filled', filledQuantity: 100, strategyId: 'vela-fade' })];

it('offers to cancel working orders only', async () => {
  const onCancel = vi.fn();
  render(<OrderBlotter orders={orders} onCancel={onCancel} />);
  const buttons = screen.getAllByRole('button', { name: /^Cancel/ });
  expect(buttons).toHaveLength(1);
  await userEvent.click(buttons[0]!);
  expect(onCancel).toHaveBeenCalledWith(orders[0]);
});

it('is read only without a cancel handler, and names the source', () => {
  render(<OrderBlotter orders={orders} strategyNames={{ 'vela-fade': 'Vela fade' }} />);
  expect(screen.queryByRole('button', { name: /^Cancel/ })).toBeNull();
  expect(screen.getByText('Vela fade')).toBeDefined();
  expect(screen.getByText('Manual')).toBeDefined();
});
