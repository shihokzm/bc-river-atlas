import { describe, expect, it } from 'vitest';
import { sparkline } from './sparkline';

const at = (hour: number, level: number | null) => ({
  observedAt: new Date(Date.UTC(2026, 11, 1, hour)).toISOString(),
  level,
  discharge: null,
});

describe('sparkline', () => {
  it('scales time to the width and level to the height', () => {
    expect(sparkline([at(0, 1), at(1, 3), at(2, 2)], 100, 40)).toEqual({
      parts: [
        [
          [0, 40],
          [50, 0],
          [100, 20],
        ],
      ],
      end: [100, 20],
    });
  });

  it('breaks the line where readings are missing', () => {
    const points = [at(0, 1), at(1, 2), at(3, null), at(10, 2), at(11, 1)];
    expect(sparkline(points, 100, 40)?.parts.map((p) => p.length)).toEqual([
      2, 2,
    ]);
  });

  it('draws a level that never changes in the middle', () => {
    expect(sparkline([at(0, 1), at(1, 1)], 100, 40)?.end).toEqual([100, 20]);
  });

  it('is empty without two readings', () => {
    expect(sparkline([], 100, 40)).toBeNull();
    expect(sparkline([at(0, 1), at(1, null)], 100, 40)).toBeNull();
  });
});
