import { describe, expect, it } from 'vitest';
import { isNight } from './isNight';

const MINUTE = 60_000;

describe('isNight', () => {
  // Sunrise and sunset in Vancouver, in UTC. The rivers are a little further
  // west, so 10 minutes before and after must be on the right side.
  it.each([
    ['winter', '2026-12-21T16:05:00Z', '2026-12-22T00:16:00Z'],
    ['spring', '2026-03-20T14:12:00Z', '2026-03-21T02:22:00Z'],
    ['summer', '2026-06-21T12:07:00Z', '2026-06-22T04:21:00Z'],
  ])('follows the sun in %s', (_, sunrise, sunset) => {
    const up = Date.parse(sunrise);
    const down = Date.parse(sunset);
    expect(isNight(up - 10 * MINUTE)).toBe(true);
    expect(isNight(up + 10 * MINUTE)).toBe(false);
    expect(isNight(down - 10 * MINUTE)).toBe(false);
    expect(isNight(down + 10 * MINUTE)).toBe(true);
  });
});
