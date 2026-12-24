import { expect, it } from 'vitest';
import { createScale, roundTicks } from './scale';

it('picks round ticks inside the range', () => {
  expect(roundTicks(-120, 340)).toEqual([0, 200]);
  expect(roundTicks(-100, 2900)).toEqual([0, 1000, 2000]);
  expect(roundTicks(-5200, 8800)).toEqual([-5000, 0, 5000]);
});

it('copes with a flat line at zero', () => {
  const { y, yTicks } = createScale([
    { x: 0, y: 0 },
    { x: 1, y: 0 },
  ]);
  expect(yTicks).toContain(0);
  expect(y(0)).toBeGreaterThan(0);
});

it('keeps zero in view and maps to percentages', () => {
  const { x, y } = createScale([
    { x: 10, y: 50 },
    { x: 20, y: 100 },
  ]);
  expect([x(10), x(15), x(20)]).toEqual([0, 50, 100]);
  expect(y(0)).toBeLessThan(100);
  expect(y(100)).toBeGreaterThan(0);
  expect(y(100)).toBeLessThan(y(50));
});
