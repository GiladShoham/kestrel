// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { BacktestForm } from './index';

const initial = { kind: 'momentum', symbol: 'ORCA', lookback: 20, tradeSize: 100 } as const;

it('submits the settings as numbers', async () => {
  const onSubmit = vi.fn();
  render(<BacktestForm symbols={['ORCA', 'VELA']} initial={initial} onSubmit={onSubmit} />);
  await userEvent.selectOptions(screen.getByLabelText('Signal'), 'breakout');
  await userEvent.selectOptions(screen.getByLabelText('Instrument'), 'VELA');
  const lookback = screen.getByLabelText('Lookback in days');
  await userEvent.clear(lookback);
  await userEvent.type(lookback, '45');
  await userEvent.click(screen.getByRole('button', { name: 'Run backtest' }));
  expect(onSubmit).toHaveBeenCalledWith({ kind: 'breakout', symbol: 'VELA', lookback: 45, tradeSize: 100 });
});

it('refuses a lookback outside the range', async () => {
  const onSubmit = vi.fn();
  render(<BacktestForm symbols={['ORCA']} initial={{ ...initial, lookback: 500 }} onSubmit={onSubmit} />);
  await userEvent.click(screen.getByRole('button', { name: 'Run backtest' }));
  expect(onSubmit).not.toHaveBeenCalled();
});
