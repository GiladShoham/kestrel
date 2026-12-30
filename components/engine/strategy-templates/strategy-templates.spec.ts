import { readSignal } from '@kestrel/engine/strategy-runner';
import { expect, it } from 'vitest';
import { createFromTemplate, defaultLookback, findTemplate, listTemplates } from './index';

const request = { name: 'Mine', symbol: 'ORCA', lookback: 40, tradeSize: 50 };

it('lists the newest template first, each with its own id', () => {
  const templates = listTemplates();
  expect(templates[0]?.id).toBe('early-escape');
  expect(new Set(templates.map(({ id }) => id)).size).toBe(templates.length);
});

it('creates a paused strategy with the chosen settings', () => {
  const template = findTemplate('steady-trend')!;
  expect(createFromTemplate(template, request, 'mine')).toMatchObject({
    ...request,
    id: 'mine',
    kind: 'momentum',
    status: 'paused',
    templateId: 'steady-trend',
  });
});

it('raises a lookback that is too short', () => {
  expect(createFromTemplate(findTemplate('steady-trend')!, { ...request, lookback: 2 }, 'mine').lookback).toBe(8);
});

it('gives signals their default lookback', () => {
  const prices = Array.from({ length: defaultLookback('momentum') + 1 }, (_, index) => 100 + index);
  expect(readSignal({ kind: 'momentum' }, prices)).toBe('long');
  expect(readSignal({ kind: 'momentum' }, prices.slice(1))).toBe('hold');
});
