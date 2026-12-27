import { describe, it, expect } from 'vitest';
import { filterByPeriod } from './filterByPeriod';

function pointAt(observedAt: string) {
  return { observedAt, level: 1, discharge: 40 };
}

const tenDaysAgo = pointAt('2026-12-14T12:00:00Z');
const threeDaysAgo = pointAt('2026-12-21T12:00:00Z');
const oneDayAgo = pointAt('2026-12-23T12:00:00Z');
const last = pointAt('2026-12-24T12:00:00Z');
const points = [tenDaysAgo, threeDaysAgo, oneDayAgo, last];

describe('filterByPeriod', () => {
  it('24h keeps the last 24 hours, including exactly 24 hours ago', () => {
    expect(filterByPeriod(points, '24h')).toEqual([oneDayAgo, last]);
  });
  it('7d keeps the last 7 Days', () => {
    expect(filterByPeriod(points, '7d')).toEqual([
      threeDaysAgo,
      oneDayAgo,
      last,
    ]);
  });
  it('30d keeps the last 30 Days', () => {
    expect(filterByPeriod(points, '30d')).toEqual([
      tenDaysAgo,
      threeDaysAgo,
      oneDayAgo,
      last,
    ]);
  });
  it('returns an empty array when there are no points', () => {
    expect(filterByPeriod([], '24h')).toEqual([]);
  });
});
