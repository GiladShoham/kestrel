// @vitest-environment jsdom
import type { BacktestReport, StrategyTemplate } from '@kestrel/contracts/strategies';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { reportCache, StrategyHub, type StrategyHubProps } from './index';

beforeAll(() => {
  // jsdom has no modal dialogs, so open and close them by attribute.
  HTMLDialogElement.prototype.showModal = function show() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
});

const template = (id: string, overrides: Partial<StrategyTemplate>): StrategyTemplate => ({
  id,
  name: id,
  description: 'An idea.',
  kind: 'momentum',
  symbol: 'ORCA',
  lookback: 20,
  tradeSize: 100,
  risk: 'low',
  publishedAt: '2026-02-11T09:00:00Z',
  ...overrides,
});
const templates = [template('Trend', {}), template('Fade', { kind: 'mean-reversion', symbol: 'VELA' })];
const report = { equity: [], profit: 100, totalReturn: 0.1, maxDrawdown: 0, sharpe: 1, winRate: 1, tradeCount: 1 };

const requests: { path: string; body?: unknown }[] = [];

beforeEach(() => {
  requests.length = 0;
  reportCache.clear();
  vi.stubGlobal('fetch', async (path: string, init: RequestInit) => {
    const body = init.body ? JSON.parse(String(init.body)) : undefined;
    requests.push({ path, body });
    if (path.endsWith('/templates')) return Response.json(templates);
    if (path.endsWith('/quotes')) return Response.json([{ symbol: 'ORCA' }, { symbol: 'VELA' }]);
    if (path.endsWith('/backtests')) return Response.json(report as unknown as BacktestReport);
    return Response.json({ ...body, id: 'new', status: 'paused' }, { status: 201 });
  });
});
afterEach(() => vi.unstubAllGlobals());

function show(props: StrategyHubProps = {}) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <StrategyHub {...props} />
    </QueryClientProvider>,
  );
}

it('filters templates', async () => {
  show();
  await screen.findByRole('row', { name: /Fade/ });
  await userEvent.selectOptions(screen.getByLabelText('Signal'), 'mean-reversion');
  expect(screen.queryByRole('row', { name: /Trend/ })).toBeNull();
  await userEvent.type(screen.getByLabelText('Search templates'), 'nothing like this');
  expect(screen.getByText('No template matches. Try fewer filters')).toBeDefined();
});

it('compares two templates', async () => {
  show();
  // The boxes are disabled until the backtests are in.
  expect(await screen.findAllByText('+10.0%')).toHaveLength(2);
  await userEvent.click(screen.getByRole('checkbox', { name: 'Compare Trend' }));
  await userEvent.click(screen.getByRole('checkbox', { name: 'Compare Fade' }));
  await userEvent.click(screen.getByRole('tab', { name: 'Compare returns' }));
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
});

it('clones the selected template', async () => {
  show();
  await userEvent.click(await screen.findByRole('row', { name: /Fade/ }));
  await userEvent.click(screen.getByRole('button', { name: 'Clone template' }));
  await userEvent.click(screen.getByRole('button', { name: 'Create strategy' }));
  expect(await screen.findByText(/My fade is on the strategies page/)).toBeDefined();
  expect(requests.at(-1)).toEqual({
    path: '/api/strategies/templates/Fade/clone',
    body: { name: 'My fade', symbol: 'VELA', lookback: 20, tradeSize: 100 },
  });
});

it('runs no backtests for people who may not', async () => {
  show({ backtestBlockedReason: 'Not available to a viewer', cloneBlockedReason: 'Not available to a viewer' });
  await screen.findByRole('row', { name: /Trend/ });
  expect(requests.some(({ path }) => path.endsWith('/backtests'))).toBe(false);
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Clone template' }).disabled).toBe(true);
});
