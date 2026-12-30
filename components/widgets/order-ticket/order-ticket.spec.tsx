// @vitest-environment jsdom
import { useState } from 'react';
import type { Quote } from '@kestrel/contracts/market-data';
import type { OrderDraft } from '@kestrel/contracts/orders';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { OrderTicket, type OrderTicketProps } from './index';

const quote = (symbol: string, last: number) =>
  ({ symbol, name: symbol, last, bid: last - 1, ask: last + 1, bidSize: 100, askSize: 100 }) as Quote;

function setUp(props: Partial<OrderTicketProps> = {}) {
  const onDraftChange = vi.fn();
  const onSubmit = vi.fn();
  function Page() {
    const [draft, setDraft] = useState<OrderDraft>({ symbol: 'ORCA', side: 'buy', type: 'market', quantity: 100 });
    return (
      <OrderTicket
        quotes={[quote('ORCA', 180), quote('VELA', 90)]}
        draft={draft}
        onDraftChange={(next) => {
          onDraftChange(next);
          setDraft(next);
        }}
        onSubmit={onSubmit}
        {...props}
      />
    );
  }
  render(<Page />);
  return { onDraftChange, onSubmit };
}

it('says what it will send, and sends it', async () => {
  const { onSubmit } = setUp();
  await userEvent.click(screen.getByRole('button', { name: /Sell at bid/ }));
  await userEvent.click(screen.getByRole('button', { name: 'Sell 100 ORCA' }));
  expect(onSubmit).toHaveBeenCalledOnce();
});

it('starts a limit order at the last price and drops it with the instrument', async () => {
  const { onDraftChange } = setUp();
  await userEvent.selectOptions(screen.getByLabelText('Type'), 'limit');
  expect(onDraftChange).toHaveBeenLastCalledWith(expect.objectContaining({ type: 'limit', limitPrice: 180 }));
  await userEvent.selectOptions(screen.getByLabelText('Instrument'), 'VELA');
  expect(onDraftChange).toHaveBeenLastCalledWith(
    expect.objectContaining({ symbol: 'VELA', type: 'market', limitPrice: undefined }),
  );
});

it('cannot be sent without a quantity or while blocked', async () => {
  setUp();
  await userEvent.clear(screen.getByLabelText('Quantity'));
  expect(screen.getByRole<HTMLButtonElement>('button', { name: /^Buy 0/ }).disabled).toBe(true);
});

it('fills in the quantity from a preset', async () => {
  const { onDraftChange } = setUp();
  await userEvent.click(screen.getByRole('button', { name: '500' }));
  expect(onDraftChange).toHaveBeenLastCalledWith(expect.objectContaining({ quantity: 500 }));
  expect(screen.getByRole('button', { name: 'Buy 500 ORCA' })).toBeDefined();
});

it('shows what the order costs in the end, and lets the user pick a venue', async () => {
  const { onDraftChange } = setUp({ estimate: { price: 181, notional: 18_100, fee: 0.35 } });
  expect(screen.getByText('$18,100.35')).toBeDefined();
  await userEvent.click(screen.getByRole('button', { name: 'Dark pool' }));
  expect(onDraftChange).toHaveBeenLastCalledWith(expect.objectContaining({ venue: 'dark-pool' }));
});

it('lists recent orders in the chosen instrument', async () => {
  setUp();
  expect(within(screen.getByRole('region', { name: 'Recent ORCA orders' })).getAllByRole('listitem')).toHaveLength(2);
  await userEvent.selectOptions(screen.getByLabelText('Instrument'), 'VELA');
  expect(within(screen.getByRole('region', { name: 'Recent VELA orders' })).getAllByRole('listitem')).toHaveLength(3);
});

it('explains why it is blocked', () => {
  setUp({ blockedReason: 'The kill switch is on' });
  expect(screen.getByText('The kill switch is on')).toBeDefined();
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Buy 100 ORCA' }).disabled).toBe(true);
});
