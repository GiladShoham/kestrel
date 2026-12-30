// @vitest-environment jsdom
import type { Quote } from '@kestrel/contracts/market-data';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { Watchlist } from './index';

const quote = (symbol: string, change: number) =>
  ({ symbol, name: `${symbol} Inc`, last: 100, previousClose: 100, change }) as Quote;
const quotes = [quote('VELA', -0.02), quote('ASTR', 0.01), quote('ORCA', 0.03)];
const symbols = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getByText(/^[A-Z]{4}$/).textContent);

it('opens in alphabetical order', () => {
  render(<Watchlist quotes={quotes} history={{}} onSelect={vi.fn()} />);
  expect(symbols()).toEqual(['ASTR', 'ORCA', 'VELA']);
});

it('brings the biggest gains to the top, and selects from the sorted list', async () => {
  const onSelect = vi.fn();
  render(<Watchlist quotes={quotes} history={{}} onSelect={onSelect} />);
  await userEvent.click(screen.getByRole('button', { name: 'Change' }));
  expect(symbols()).toEqual(['ORCA', 'ASTR', 'VELA']);
  await userEvent.click(screen.getByText('ORCA'));
  expect(onSelect).toHaveBeenCalledExactlyOnceWith('ORCA');
});
