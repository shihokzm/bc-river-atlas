import { describe, it, expect } from 'vitest';
import { findEarlier, minutesBetween } from './findEarlier';

function pointAt(observedAt: string) {
  return { observedAt, level: 1, discharge: 40 };
}

const yesterday = pointAt('2026-12-23T11:55:00Z');
const twoHoursAgo = pointAt('2026-12-24T09:55:00Z');
const oneHourAgo = pointAt('2026-12-24T10:55:00Z');
const last = pointAt('2026-12-24T12:00:00Z');

describe('findEarlier', () => {
  const points = [yesterday, twoHoursAgo, oneHourAgo, last];

  it('1h finds the point nearest to 1 hour ago', () => {
    expect(findEarlier(points, '1h')).toEqual(oneHourAgo);
  });
  it('returns null when the nearest point is more than 30 minutes off', () => {
    expect(findEarlier([twoHoursAgo, last], '1h')).toBeNull();
  });
  it('1d finds the point nearest to yesterday', () => {
    expect(findEarlier(points, '1d')).toEqual(yesterday);
  });
  it('returns null when there are no points', () => {
    expect(findEarlier([], '1h')).toBeNull();
  });
});

describe('minutesBetween', () => {
  it('counts the minutes between two times', () => {
    expect(minutesBetween(oneHourAgo.observedAt, last.observedAt)).toBe(65);
  });
});
