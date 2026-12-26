import { filterByPeriod } from './filterByPeriod';
import type { RangePoint } from './types';

// A longer time without a reading is a gap in the line.
const LONGEST_STEP = 6 * 60 * 60 * 1000;

export type Sparkline = {
  /** One list of [x, y] for every unbroken part of the line. */
  parts: [number, number][][];
  /** The newest reading. */
  end: [number, number];
};

/** The water level of the last 30 days, scaled to a small picture. */
export function sparkline(
  points: RangePoint[],
  width: number,
  height: number,
): Sparkline | null {
  const readings = filterByPeriod(points, '30d')
    .filter((p) => p.level !== null)
    .map((p) => ({ time: Date.parse(p.observedAt), level: p.level as number }));
  if (readings.length < 2) return null;

  const levels = readings.map((r) => r.level);
  const low = Math.min(...levels);
  const span = Math.max(...levels) - low;
  const start = readings[0].time;
  const time = readings[readings.length - 1].time - start || 1;

  const parts: [number, number][][] = [];
  readings.forEach((reading, i) => {
    const at: [number, number] = [
      ((reading.time - start) / time) * width,
      // A level that never changes is a line in the middle.
      span === 0
        ? height / 2
        : height - ((reading.level - low) / span) * height,
    ];
    if (i === 0 || reading.time - readings[i - 1].time > LONGEST_STEP)
      parts.push([at]);
    else parts[parts.length - 1].push(at);
  });
  return { parts, end: parts[parts.length - 1].at(-1)! };
}
