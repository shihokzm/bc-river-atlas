import type { KidsIconName } from '@/src/components/icons';
import type { KidsPeriod } from './KidsPanel';

export type Comparison = {
  icon: KidsIconName;
  /** Shown beside the icon, for example "×2". */
  count?: string;
  text: string;
};

const number = new Intl.NumberFormat('en-CA', { maximumFractionDigits: 0 });

/** "62 min ago" or "Yesterday". */
export function earlierText(period: KidsPeriod, minutesAgo: number) {
  return period === '1d' ? 'Yesterday' : `${minutesAgo} min ago`;
}

// Water level: from, to (both included, in cm), icon, text, count.
// A change between two ranges shows the measured centimetres instead.
const HEIGHTS: [number, number, KidsIconName, string, string?][] = [
  [0, 0, 'steady', 'No change!'],
  [0.1, 0.1, 'tiny', 'Just a tiny change!'],
  [0.2, 0.2, 'loonie-edge', 'As thick as a loonie!'],
  [0.4, 0.4, 'loonie-edge', 'About 2 loonies stacked up!', '×2'],
  [0.6, 0.6, 'loonie-edge', 'About 3 loonies stacked up!', '×3'],
  [0.8, 0.8, 'loonie-edge', 'About 4 loonies stacked up!', '×4'],
  [0.9, 1, 'loonie-edge', 'About 5 loonies stacked up!', '×5'],
  [1.3, 1.4, 'loonie', 'Half the width of a loonie!', '½'],
  [2.5, 2.9, 'loonie', 'About as wide as a loonie!'],
  [4.9, 5.8, 'loonie', 'About 2 loonies side by side!', '×2'],
  [6.1, 7.1, 'tennis', 'About as wide as a tennis ball!'],
  [7.2, 8.4, 'puck', 'About as wide as a hockey puck!'],
  [9.3, 11.2, 'puck', 'About 4 hockey pucks stacked up!', '×4'],
  [11.6, 13.9, 'puck', 'About 5 hockey pucks stacked up!', '×5'],
  [14, 16.5, 'five-dollar-bill', 'About as long as a $5 bill!'],
  [16.6, 19.9, 'pencil', 'About as long as a new pencil!'],
  [20, 22.9, 'soccer', 'About as wide as a soccer ball!'],
  [23, 26.6, 'basketball', 'About as wide as a basketball!'],
  [27.8, 33, 'five-dollar-bill', 'About 2 five-dollar bills end to end!', '×2'],
  [33.1, 39.9, 'pencil', 'About 2 pencils end to end!', '×2'],
  [40, 45.9, 'soccer', 'About 2 soccer balls side by side!', '×2'],
  [46, 53.3, 'basketball', 'About 2 basketballs side by side!', '×2'],
  [55, 66, 'bike-wheel', 'About as tall as a bike wheel!'],
  [67, 75, 'basketball', 'About 3 basketballs side by side!', '×3'],
  [76, 88, 'skateboard', 'About as long as a skateboard!'],
  [89, 106, 'basketball', 'About 4 basketballs side by side!', '×4'],
  [111, 135.4, 'hockey-net', 'About as tall as an NHL hockey net!'],
  [167, 190, 'hockey-net', 'About as wide as an NHL hockey net!'],
  [191, 220, 'door', 'About as tall as a front door!'],
];

/** The change in cm, for the label on the water, and what it compares to. Levels are in metres. */
export function levelText(
  earlier: number,
  now: number,
): Comparison & { changeText: string } {
  // In cm, with one decimal.
  const change = Math.round((now - earlier) * 1000) / 10;
  const size = Math.abs(change);
  const changeText =
    change === 0 ? 'Same' : `${change > 0 ? '+' : '-'}${size} cm`;
  const match = HEIGHTS.find(([from, to]) => size >= from && size <= to);
  if (match) {
    const [, , icon, text, count] = match;
    return { changeText, icon, text, count };
  }
  const verb = change > 0 ? 'rose' : 'dropped';
  return { changeText, icon: 'tape', text: `The water ${verb} by ${size} cm!` };
}

// Flow rate: used below this flow (L/s), size (L), icon, text for the time.
// Fire Boss, one large scoop, up to 2,700 L: https://blog.gov.bc.ca/bcwildfire/meet-the-bc-wildfire-service-aviation-fleet/
// 25 m pool: 25 x 10 x 2 m.
// UBC Aquatic Centre, all pools and the hot tub: https://magazine.alumni.ubc.ca/2017/winter-2017/features/making-a-splash
// Science World: a ball 40 m across. Only the width comes from the dome, as reported in 2026
// (other sites say 36 or 47 m): https://dailyhive.com/vancouver/science-world-vancouver-fifa-world-cup-beautiful-dome
const FILLS: [number, number, KidsIconName, (time: string) => string][] = [
  [1, 1, 'bottle', (t) => `It could fill a 1 L bottle in about ${t}!`],
  [4, 4, 'milk', (t) => `It could fill a 4 L milk jug in about ${t}!`],
  [10, 10, 'bucket', (t) => `It could fill a 10 L bucket in about ${t}!`],
  [150, 150, 'bath', (t) => `It could fill a 150 L bathtub in about ${t}!`],
  [
    2_700,
    2_700,
    'plane',
    (t) =>
      `In about ${t}, enough water passes for one big scoop by a firefighting plane!`,
  ],
  [10_000, 500_000, 'lane', (t) => `It could fill a 25 m pool in about ${t}!`],
  [
    100_000,
    4_900_000,
    'pool',
    (t) =>
      `It could fill the UBC Aquatic Centre’s pools and hot tub in about ${t}!`,
  ],
  [
    Infinity,
    33_500_000,
    'dome',
    (t) =>
      `It could fill a ball as wide as Science World’s dome in about ${t}!`,
  ],
];

const count = (value: number, unit: string) =>
  `${value} ${unit}${value === 1 ? '' : 's'}`;

// "5 minutes and 12 seconds"
function duration(total: number) {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  if (minutes === 0) return count(seconds, 'second');
  if (seconds === 0) return count(minutes, 'minute');
  return `${count(minutes, 'minute')} and ${count(seconds, 'second')}`;
}

/** m³/s to L/s. Rounded, because 1.001 * 1000 is not exactly 1001. */
export const toLitres = (flow: number) => Math.round(flow * 1e6) / 1e3;

/** What the river could fill, and how fast. The flow is in m³/s. */
export function flowText(now: number): Comparison {
  const flow = toLitres(now);
  const match = flow > 0 && FILLS.find(([below]) => flow < below);
  if (!match) {
    return {
      icon: 'river',
      text: `The latest reading is ${number.format(flow)} litres per second.`,
    };
  }
  const [, size, icon, text] = match;
  return { icon, text: text(duration(Math.round(size / flow))) };
}

/** How the flow changed. Flows are in m³/s. */
export function flowChangeText(
  earlier: number,
  now: number,
  period: KidsPeriod,
  minutesAgo: number,
): Comparison {
  const then =
    period === '1d' ? 'yesterday at this time' : `${minutesAgo} minutes ago`;
  const change = Math.round(toLitres(now) - toLitres(earlier));
  if (change === 0)
    return { icon: 'steady', text: `The same flow as ${then}.` };
  const size = Math.abs(change);
  const litres = `${number.format(size)} ${size === 1 ? 'litre' : 'litres'}`;
  return change > 0
    ? { icon: 'up', text: `${litres} more per second than ${then}.` }
    : { icon: 'down', text: `${litres} less per second than ${then}.` };
}
