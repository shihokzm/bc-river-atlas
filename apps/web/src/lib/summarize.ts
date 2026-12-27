import type { RangePoint } from './types';

type Metric = 'level' | 'discharge';
export type Reading = { time: number; value: number };

const timeZone = 'America/Vancouver';
const dayName = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone,
});

/** The readings of one metric, without the empty ones. Oldest first. */
export function readings(points: RangePoint[], metric: Metric): Reading[] {
  return points.flatMap((point) => {
    const value = point[metric];
    return value === null
      ? []
      : [{ time: Date.parse(point.observedAt), value }];
  });
}

/** The lowest and the highest reading. The newest one, if there are several. */
export function lowAndHigh(list: Reading[]) {
  if (list.length === 0) return null;
  return {
    low: list.reduce((a, b) => (b.value <= a.value ? b : a)),
    high: list.reduce((a, b) => (b.value >= a.value ? b : a)),
  };
}

/** The lowest and the highest value of every day in BC, newest day first. */
export function byDay(list: Reading[]) {
  const days = new Map<string, { low: number; high: number }>();
  for (const { time, value } of list) {
    const name = dayName.format(time);
    const day = days.get(name);
    days.set(name, {
      low: Math.min(value, day?.low ?? value),
      high: Math.max(value, day?.high ?? value),
    });
  }
  return [...days].map(([day, values]) => ({ day, ...values })).reverse();
}
