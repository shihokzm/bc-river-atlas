// The picture behind the fish: water, distant hills, the gravel riverbed,
// rocks and grass. Illustrative. The moving light and bubbles are in riverAmbience.ts.
import { clamp, hex, lerp, mix, smooth } from './riverGeometry';

const TAU = Math.PI * 2;
const HAZE = hex('#4a9a9c');
const STONES = [
  '#8f9d96',
  '#5f8286',
  '#c2a98e',
  '#c0a690',
  '#6b9490',
  '#4b727b',
].map(hex);
const LEAVES = ['#5fa468', '#3f8a63', '#2c7360', '#86b66b'].map(hex);

/** How much of the picture shows: 0 above water, 1 once the camera is under. */
export const underwaterFade = (underwater: number) =>
  smooth(0.35, 0.8, underwater);

const rgb = (c: number[], alpha = 1) =>
  `rgba(${c.map((v) => Math.round(clamp(v) * 255)).join(',')},${alpha})`;

// The same numbers every time, so the picture does not change on resize.
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function shape(c: CanvasRenderingContext2D, points: number[][], fill: string) {
  c.fillStyle = fill;
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
}

/** A low-poly rock that sits on y. Haze: 0 near, 1 far. */
function rock(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  haze: number,
  rand: () => number,
) {
  const stone = STONES[Math.floor(rand() * STONES.length)];
  const n = 9;
  const height = 0.62 + rand() * 0.2;
  const outer = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU + (rand() - 0.5) * 0.4;
    const size = r * (0.86 + rand() * 0.24);
    const dy = Math.sin(a) * size;
    // Flat below, round above.
    return [x + Math.cos(a) * size, y + dy * (dy > 0 ? 0.3 : height)];
  });
  const inner = outer.map(([px, py]) => [
    lerp(x - r * 0.1, px, 0.5 + rand() * 0.12),
    lerp(y - r * height * 0.35, py, 0.5 + rand() * 0.12),
  ]);
  const tone = (light: number) =>
    rgb(
      mix(
        stone.map((v) => v * light),
        HAZE,
        haze,
      ),
    );
  // Soft shadow on the gravel.
  c.fillStyle = 'rgba(12,60,70,.22)';
  c.beginPath();
  c.ellipse(x + r * 0.1, y + r * 0.26, r * 1.2, r * 0.2, 0, 0, TAU);
  c.fill();
  shape(c, outer, tone(0.8));
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    const up = (y - (outer[i][1] + outer[k][1]) / 2) / r;
    const light = 0.7 + up * 0.62 + rand() * 0.16;
    shape(c, [outer[i], outer[k], inner[k]], tone(light));
    shape(c, [outer[i], inner[k], inner[i]], tone(light + 0.07));
  }
  shape(c, inner, tone(1.12));
  shape(c, inner.slice(4, 8), tone(1.26));
}

/** One blade: two thin halves, light and dark. */
function blade(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  h: number,
  lean: number,
  haze: number,
  rand: () => number,
) {
  const leaf = mix(LEAVES[Math.floor(rand() * LEAVES.length)], HAZE, haze);
  const w = h * (0.045 + rand() * 0.025);
  const tip = [x + lean * h, y - h];
  const bend = [x + lean * h * 0.35, y - h * 0.55];
  shape(c, [[x - w, y], [bend[0] - w, bend[1]], tip, bend, [x, y]], rgb(leaf));
  shape(
    c,
    [[x, y], bend, tip, [bend[0] + w, bend[1]], [x + w, y]],
    rgb(leaf.map((v) => v * 0.78)),
  );
}

function ridge(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  points: number[][],
  fill: string,
) {
  shape(c, [[0, h], ...points.map(([x, y]) => [x * w, y * h]), [w, h]], fill);
}

export function paintUnderwater(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  const rand = random(4711);
  const phone = w < 640;
  const between = (a: number, b: number) => a + rand() * (b - a);

  // Water, brightest near the surface.
  const water = c.createLinearGradient(0, 0, 0, h * 0.72);
  water.addColorStop(0, '#8fe3cf');
  water.addColorStop(0.14, '#74d2ca');
  water.addColorStop(0.42, '#49b3b5');
  water.addColorStop(0.75, '#2b8f99');
  water.addColorStop(1, '#1f7885');
  c.fillStyle = water;
  c.fillRect(0, 0, w, h);
  const glow = c.createRadialGradient(w * 0.58, 0, 0, w * 0.58, 0, h * 0.62);
  glow.addColorStop(0, 'rgba(236,255,205,.6)');
  glow.addColorStop(0.45, 'rgba(200,247,214,.22)');
  glow.addColorStop(1, 'rgba(200,247,214,0)');
  c.fillStyle = glow;
  c.fillRect(0, 0, w, h);

  // The surface from below: flat, long facets that thin out with depth.
  for (let i = 0; i < 90; i++) {
    const depth = rand() ** 2.4;
    const x = between(-0.1, 1) * w;
    const y = depth * h * 0.17;
    const length = between(0.05, 0.16) * Math.max(w, 700) * (1 - depth * 0.5);
    const thick = between(2, 7) * (1 - depth * 0.7);
    const fill = i % 3 ? '232,255,222' : '40,140,146';
    shape(
      c,
      [
        [x, y],
        [x + length * 0.3, y - thick],
        [x + length, y - thick * 0.3],
        [x + length * 0.65, y + thick * 0.7],
      ],
      `rgba(${fill},${(1 - depth) * (i % 3 ? 0.36 : 0.26)})`,
    );
  }

  // Distant hills under the water.
  const far = phone ? 0.05 : 0;
  ridge(
    c,
    w,
    h,
    [
      [0, 0.54 - far],
      [0.09, 0.57 - far],
      [0.17, 0.55],
      [0.25, 0.56],
      [0.36, 0.62],
      [0.52, 0.66],
      [0.66, 0.6],
      [0.78, 0.565],
      [0.88, 0.57 - far],
      [1, 0.52 - far],
    ],
    'rgba(24,112,126,.35)',
  );
  ridge(
    c,
    w,
    h,
    [
      [0, 0.59 - far],
      [0.06, 0.575 - far],
      [0.13, 0.6],
      [0.22, 0.595],
      [0.34, 0.65],
      [0.55, 0.67],
      [0.68, 0.625],
      [0.84, 0.6],
      [0.94, 0.61 - far],
      [1, 0.575 - far],
    ],
    'rgba(20,104,118,.45)',
  );

  // The riverbed: a shallow bowl, so the middle stays open for the fish.
  const top = (x: number) => 0.6 + 0.07 * (1 - Math.abs(x * 2 - 1) ** 1.6);
  const floor = c.createLinearGradient(0, h * 0.6, 0, h);
  floor.addColorStop(0, '#4b9797');
  floor.addColorStop(0.35, '#3d8488');
  floor.addColorStop(1, '#1d5a68');
  c.fillStyle = floor;
  c.beginPath();
  c.moveTo(0, h);
  for (let i = 0; i <= 12; i++) c.lineTo((i / 12) * w, top(i / 12) * h);
  c.lineTo(w, h);
  c.closePath();
  c.fill();

  // Gravel, in rows that grow toward the viewer.
  const wide = Math.max(w, 700);
  const rows = 17;
  for (let row = 0; row < rows; row++) {
    const near = (row / (rows - 1)) ** 1.5;
    const count = Math.round(lerp(75, 14, near) * (phone ? 0.6 : 1));
    for (let i = 0; i < count; i++) {
      const u = rand();
      const y = (lerp(top(u) + 0.004, 1.02, near) + between(-0.012, 0.012)) * h;
      const r = wide * lerp(0.0035, 0.017, near) * between(0.5, 1.2);
      if (y < top(u) * h) continue;
      if (rand() < 0.62) {
        // A flat streak of light or shade between the stones.
        const light = rand() < 0.62;
        shape(
          c,
          [
            [u * w - r * 2.4, y],
            [u * w - r * 0.4, y - r * 0.22],
            [u * w + r * 2.2, y - r * 0.05],
            [u * w + r * 0.5, y + r * 0.24],
          ],
          light ? 'rgba(150,205,176,.3)' : 'rgba(18,78,90,.32)',
        );
      } else {
        rock(c, u * w, y, r, lerp(0.6, 0.18, near), rand);
      }
    }
  }

  // Bigger rocks and grass on both sides, back to front.
  const unit = phone ? h * 0.075 : Math.min(w * 0.05, h * 0.1);
  const sides = phone
    ? [
        [0.05, 0.63, 0.8],
        [0.95, 0.62, 1],
        [0.26, 0.61, 0.4],
        [0.74, 0.6, 0.4],
        [0.02, 0.72, 1.3],
        [0.86, 0.69, 1],
        [1.02, 0.77, 1.4],
        [0.12, 0.8, 1.2],
      ]
    : [
        [0.04, 0.74, 0.62],
        [0.13, 0.71, 0.55],
        [0.225, 0.68, 0.34],
        [0.2, 0.745, 0.34],
        [0.725, 0.675, 0.34],
        [0.86, 0.655, 0.34],
        [0.72, 0.715, 0.36],
        [0.89, 0.735, 0.42],
        [0.99, 0.79, 0.9],
        [0.9, 0.82, 1],
        [0.83, 0.87, 0.95],
        [1, 0.93, 1.3],
        [0.89, 0.97, 1.2],
        [0.36, 0.91, 0.36],
        [0.64, 0.98, 0.5],
        [0.05, 0.93, 1.1],
      ];
  const grass = phone
    ? [
        [0.02, 0.72, 0.6, 5],
        [0.98, 0.7, 0.9, 5],
        [0.24, 0.76, 0.9, 6],
        [0.03, 0.86, 1.4, 6],
        [0.94, 0.88, 1.6, 7],
      ]
    : [
        [0.07, 0.68, 0.45, 3],
        [0.29, 0.67, 0.35, 3],
        [0.14, 0.78, 0.9, 6],
        [0.2, 0.8, 0.8, 4],
        [0.98, 0.77, 0.9, 7],
        [0.87, 0.77, 0.6, 5],
        [0.01, 0.95, 1.6, 6],
        [0.93, 1.02, 2.9, 10],
        [0.99, 1.03, 3.4, 10],
      ];
  const items = [
    ...sides.map((v) => ({ at: v[1], v, leaf: false })),
    ...grass.map((v) => ({ at: v[1], v, leaf: true })),
  ].sort((a, b) => a.at - b.at);
  for (const { v, leaf } of items) {
    const [x, y, size, blades] = v;
    const haze = lerp(0.6, 0, clamp((y - 0.62) / 0.26));
    if (!leaf) {
      rock(c, x * w, y * h, size * unit, haze, rand);
      continue;
    }
    for (let i = 0; i < blades; i++) {
      blade(
        c,
        x * w + between(-0.55, 0.55) * size * unit,
        y * h,
        size * unit * between(0.55, 1.3),
        between(-0.3, 0.42),
        haze,
        rand,
      );
    }
  }
}
