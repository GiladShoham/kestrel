import { expect, it } from 'vitest';
import { formatDate, formatTime, minutesBefore } from './index';

const moment = new Date(2026, 2, 4, 14, 32, 5);

it('formats clock times', () => {
  expect(formatTime(moment)).toBe('14:32:05');
  expect(formatTime(moment.toISOString(), { seconds: false })).toBe('14:32');
});

it('formats dates', () => {
  expect(formatDate(moment)).toBe('4 Mar 2026');
});

it('steps back in minutes', () => {
  expect(formatTime(minutesBefore(moment, 33))).toBe('13:59:05');
});
