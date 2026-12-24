import { expect, it } from 'vitest';
import { mean, simpleMovingAverage, standardDeviation, zScore } from './index';

it('averages', () => {
  expect(mean([1, 2, 3])).toBe(2);
  expect(mean([])).toBe(0);
});

it('measures spread', () => {
  expect(standardDeviation([2, 4, 4, 4, 5, 5, 7, 9])).toBe(2);
});

it('waits for enough values', () => {
  expect(simpleMovingAverage([1, 2], 3)).toBeUndefined();
  expect(simpleMovingAverage([1, 2, 3, 4], 2)).toBe(3.5);
});

it('scores the last value against the series', () => {
  expect(zScore([10, 10, 10, 14])).toBeCloseTo(1.732, 3);
  expect(zScore([5, 5, 5])).toBe(0);
});
