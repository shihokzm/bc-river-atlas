import { describe, expect, it } from 'vitest';
import { byDay, lowAndHigh, readings } from './summarize';

const point = (observedAt: string, level: number | null) => ({
  observedAt,
  level,
  discharge: null,
});

describe('readings', () => {
  it('leaves out missing values and keeps a real 0', () => {
    const points = [
      point('2026-12-20T10:00:00Z', 0),
      point('2026-12-20T11:00:00Z', null),
    ];
    expect(readings(points, 'level')).toEqual([
      { time: Date.parse('2026-12-20T10:00:00Z'), value: 0 },
    ]);
    expect(readings(points, 'discharge')).toEqual([]);
  });
});

describe('lowAndHigh', () => {
  it('finds both, and takes the newest of equal values', () => {
    const list = [2, 1, 3, 1].map((value, time) => ({ time, value }));
    expect(lowAndHigh(list)).toEqual({
      low: { time: 3, value: 1 },
      high: { time: 2, value: 3 },
    });
  });

  it('has no answer without readings', () => {
    expect(lowAndHigh([])).toBeNull();
  });
});

describe('byDay', () => {
  it('groups by the day in BC, newest first', () => {
    const list = readings(
      [
        // 11 pm on December 19 in BC.
        point('2026-12-20T06:00:00Z', 5),
        point('2026-12-20T18:00:00Z', 2),
        point('2026-12-20T20:00:00Z', 4),
      ],
      'level',
    );
    expect(byDay(list)).toEqual([
      { day: 'Dec 20', low: 2, high: 4 },
      { day: 'Dec 19', low: 5, high: 5 },
    ]);
  });
});
