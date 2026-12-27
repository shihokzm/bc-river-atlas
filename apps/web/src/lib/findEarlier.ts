import type { KidsPeriod } from '@/src/components/charts/KidsPanel';
import type { RangePoint } from './types';

const MINUTE = 60 * 1000;
const MINUTES = { '1h': 60, '1d': 24 * 60 };

export function findEarlier(
  points: RangePoint[],
  period: KidsPeriod,
): RangePoint | null {
  const lastPoint = points.at(-1);
  if (!lastPoint) {
    return null;
  }
  const target = Date.parse(lastPoint.observedAt) - MINUTES[period] * MINUTE;
  let nearest: RangePoint | null = null;
  let smallest = 30 * MINUTE;
  for (const point of points) {
    const gap = Math.abs(Date.parse(point.observedAt) - target);
    if (gap <= smallest) {
      nearest = point;
      smallest = gap;
    }
  }
  return nearest;
}

export function minutesBetween(earlier: string, now: string): number {
  return Math.round((Date.parse(now) - Date.parse(earlier)) / MINUTE);
}
