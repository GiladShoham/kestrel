import { expect, it } from 'vitest';
import { createScale, roundTicks } from './scale';

it('covers the range with round ticks', () => {
  expect(roundTicks(-120, 340)).toEqual([-200, 0, 200, 400]);
  expect(roundTicks(0, 2900)).toEqual([0, 1000, 2000, 3000]);
});

it('copes with a flat line at zero', () => {
  expect(new Set(roundTicks(0, 0)).size).toBeGreaterThan(1);
});

it('keeps zero in view and maps to percentages', () => {
  const { x, y } = createScale([
    { x: 10, y: 50 },
    { x: 20, y: 100 },
  ]);
  expect([x(10), x(15), x(20)]).toEqual([0, 50, 100]);
  expect(y(0)).toBe(100);
  expect(y(100)).toBe(0);
});
