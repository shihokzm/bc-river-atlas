import type { Period } from '@/src/components/charts/ChartPanel';
import type { RangePoint } from './types';

const HOURS = { '24h': 24, '7d': 24 * 7, '30d': 24 * 30 };

export function filterByPeriod(
  points: RangePoint[],
  period: Period,
): RangePoint[] {
  // Get the last point.
  const lastPoint = points.at(-1);
  if (!lastPoint) {
    return [];
  }
  // Convert the time of the last point to milliseconds.
  const end = Date.parse(lastPoint.observedAt);
  // Calculate the start of the period.
  const start = end - HOURS[period] * 60 * 60 * 1000;
  // Keep only the points inside the period.
  return points.filter((point) => Date.parse(point.observedAt) >= start);
}
