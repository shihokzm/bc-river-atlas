import type { KidsPeriod } from './KidsPanel';

// An Olympic pool: 50 m x 25 m x 2 m, in m³. Some are deeper, so the text says "about".
const POOL = 2500;

/** "62 min ago" or "Yesterday". */
export function earlierText(period: KidsPeriod, minutesAgo: number) {
  return period === '1d' ? 'Yesterday' : `${minutesAgo} min ago`;
}

/** The change on the water and the sentence below it. Levels are in metres. */
export function levelText(
  earlier: number,
  now: number,
  period: KidsPeriod,
  minutesAgo: number,
) {
  const time =
    period === '1d' ? 'in the last day' : `in the last ${minutesAgo} minutes`;
  // In cm, with one decimal.
  const change = Math.round((now - earlier) * 1000) / 10;
  if (change === 0) {
    return {
      changeText: 'Same',
      sentence: `The water stayed the same ${time}.`,
    };
  }
  const size = Math.abs(change);
  return change > 0
    ? {
        changeText: `+${size} cm`,
        sentence: `The water rose by ${size} cm ${time}!`,
      }
    : {
        changeText: `-${size} cm`,
        sentence: `The water fell by ${size} cm ${time}!`,
      };
}

/** How long the river takes to fill a pool. The flow is in m³/s. */
export function flowText(now: number) {
  if (now <= 0) return 'No water is flowing by right now.';
  const total = Math.round(POOL / now);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  const time =
    minutes === 0 ? `${seconds} seconds` : `${minutes} min ${seconds} s`;
  return `At this rate, the river could fill about one Olympic pool every ${time}.`;
}
