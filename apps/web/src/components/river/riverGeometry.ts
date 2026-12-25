import type { Light, Landmark } from './types';
export interface MeshData {
  positions: number[];
  colors: number[];
}
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  let t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const TAU = Math.PI * 2;
export const hex = (s: string) =>
  [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
export const mix = (a: number[], b: number[], t: number) =>
  a.map((v, i) => lerp(v, b[i], t));
export const sub = (a: number[], b: number[]) => a.map((v, i) => v - b[i]);
export const cross = (a: number[], b: number[]) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const norm = (a: number[]) => {
  let l = Math.hypot(...a) || 1;
  return a.map((v) => v / l);
};
export const dot = (a: number[], b: number[]) =>
  a.reduce((s, v, i) => s + v * b[i], 0);
export function riverCenter(x: number) {
  return 0.74 * Math.sin(x * 0.57) + 0.38 * Math.sin(x * 1.08 + 0.4);
}
// A gently widening stretch of the main channel around the dive (x = 6).
// The same profile drives the banks, bed, water, vegetation and swimming paths.
function mainChannelReach(x: number) {
  return smooth(-3, 3, x) * (1 - smooth(6.5, 10, x));
}
export function riverWidth(x: number) {
  return (
    0.48 +
    0.12 * Math.sin(x * 0.82) +
    1.52 * Math.exp(-Math.pow((x + 7.5) / 2.25, 4)) +
    4.3 * smooth(7, 15, x) +
    1.72 * mainChannelReach(x)
  );
}
export function waterHeight(x: number) {
  return 0.1 + 0.55 * (1 - smooth(-8, 9, x)) + 0.2 * (1 - smooth(-15, -8, x));
}
export function createLandscape() {
  let seed = 2401;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const groups: { land: MeshData; water: MeshData } = {
    land: { positions: [], colors: [] },
    water: { positions: [], colors: [] },
  };
  let group = groups.land;
  const light = norm([-0.65, 1, -0.55]);
  function tri(
    a: number[],
    b: number[],
    c: number[],
    col: number[],
    lit = true,
  ) {
    let n = norm(cross(sub(b, a), sub(c, a)));
    if (n[1] < 0) n = n.map((v) => -v);
    let f = lit ? 0.78 + 0.24 * Math.max(0, dot(n, light)) : 1;
    let color = col.map((v) => clamp(v * f));
    group.positions.push(...a, ...b, ...c);
    group.colors.push(...color, ...color, ...color);
  }
  function quad(
    a: number[],
    b: number[],
    c: number[],
    d: number[],
    col: number[],
    lit = true,
  ) {
    tri(a, b, c, col, lit);
    tri(a, c, d, col, lit);
  }
  const peaks: number[][] = [];
  // High headwaters at the far end; the lower river opens into a low floodplain.
  for (let s of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      let x = -16 + i * 2.15,
        z = s * (3.2 + rand() * 3.8),
        h = (2.1 + rand() * 3.7) * (1 - 0.88 * smooth(-5, 10, x));
      peaks.push([x, z, h, 1.15 + rand() * 1.7, 1.35 + rand() * 1.8]);
    }
    for (let i = 0; i < 8; i++) {
      let x = -20 + i * 4.2,
        z = s * (8 + rand() * 4),
        h = (3.5 + rand() * 3.4) * (1 - 0.7 * smooth(-4, 12, x));
      peaks.push([x, z, h, 2.4 + rand() * 2.3, 2.7 + rand() * 2.5]);
    }
  }
  peaks.push(
    [-16, 0, 5.3, 2.3, 4.5],
    [-13.7, -3.8, 3.7, 1.5, 2],
    [-15, 4, 5.2, 2, 2],
  );
  function ground(x: number, z: number) {
    let d = Math.abs(z - riverCenter(x)) - riverWidth(x);
    if (d < 0)
      return (
        waterHeight(x) -
        0.035 -
        (0.75 + 0.18 * mainChannelReach(x)) *
          Math.pow(
            Math.max(0, 1 - Math.abs(z - riverCenter(x)) / riverWidth(x)),
            0.65,
          )
      );
    let h =
      0.1 +
      0.08 * Math.sin(x * 2.2 + z * 2.4) +
      0.07 * Math.cos(z * 3.8 - x * 0.95);
    for (let [px, pz, ph, sx, sz] of peaks) {
      let r = Math.hypot((x - px) / sx, (z - pz) / sz);
      h = Math.max(h, ph * Math.exp(-r * r * 0.95));
    }
    return waterHeight(x) + 0.014 + smooth(0, 2.6, d) * Math.max(0.04, h);
  }
  const pal = {
    forest: hex('#739a7c'),
    grass: hex('#b6c589'),
    rock: hex('#8fa7ad'),
    snow: hex('#cbd3c4'),
    sand: hex('#d1bd99'),
    bed: hex('#6c9792'),
  };
  function landColor(x: number, y: number, z: number) {
    let e = y - waterHeight(x),
      d = Math.abs(z - riverCenter(x)) - riverWidth(x);
    if (d < 0) return mix(pal.bed, pal.sand, 0.12 + rand() * 0.22);
    let c = mix(
      pal.forest,
      pal.grass,
      0.27 + 0.28 * (0.5 + 0.5 * Math.sin(x * 0.9 + z * 0.75)),
    );
    c = mix(c, pal.sand, (1 - smooth(0.03, 0.22, d)) * 0.78);
    c = mix(c, pal.rock, smooth(2.0, 4.5, e));
    c = mix(c, pal.snow, smooth(4.0, 5.0, e));
    return c.map((v) => v * (0.84 + rand() * 0.29));
  }
  // Bank mesh runs past the camera; no exposed vertical sides or floating slab.
  const nx = 124,
    nz = 26,
    xs = Array.from({ length: nx + 1 }, (_, i) => -22 + (44 * i) / nx);
  for (let s of [-1, 1]) {
    let grid: number[][][] = [];
    for (let i = 0; i <= nx; i++) {
      let row: number[][] = [];
      for (let j = 0; j <= nz; j++) {
        let x = xs[i] + (j > 0 && i > 0 && i < nx ? (rand() - 0.5) * 0.26 : 0);
        let z =
          riverCenter(x) + s * lerp(riverWidth(x), 19, Math.pow(j / nz, 1.36));
        if (j > 0 && j < nz) z += (rand() - 0.5) * 0.26;
        row.push([x, ground(x, z), z]);
      }
      grid.push(row);
    }
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        let a = grid[i][j],
          b = grid[i + 1][j],
          c = grid[i + 1][j + 1],
          d = grid[i][j + 1],
          x = (a[0] + c[0]) / 2,
          y = (a[1] + c[1]) / 2,
          z = (a[2] + c[2]) / 2;
        if ((i + j) % 2) {
          tri(a, b, d, landColor(x, y, z));
          tri(b, c, d, landColor(x, y, z));
        } else {
          tri(a, b, c, landColor(x, y, z));
          tri(a, c, d, landColor(x, y, z));
        }
      }
  }
  // Riverbed. The river surface is a separate mesh, so transparency is controllable.
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < 8; j++) {
      let p = (x: number, k: number) => {
        let z = riverCenter(x) + riverWidth(x) * (2 * k - 1);
        return [x, ground(x, z) - 0.018, z];
      };
      let a = p(xs[i], j / 8),
        b = p(xs[i + 1], j / 8),
        c = p(xs[i + 1], (j + 1) / 8),
        d = p(xs[i], (j + 1) / 8);
      quad(a, b, c, d, landColor(a[0], a[1], a[2]));
    }
  const treeColors = [
    '#537d68',
    '#648e75',
    '#79a185',
    '#8eb394',
    '#a4bb92',
  ].map(hex);
  function cone(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    n: number,
    col: number[],
    phase: number,
    lean = 0.12,
  ) {
    let top = [x + r * lean, y + h, z - r * 0.1];
    for (let k = 0; k < n; k++) {
      let a = phase + (k * TAU) / n,
        b = phase + ((k + 1) * TAU) / n;
      let c = col.map((v) => v * (0.85 + rand() * 0.21));
      tri(
        [x + Math.cos(a) * r, y, z + Math.sin(a) * r],
        top,
        [x + Math.cos(b) * r, y, z + Math.sin(b) * r],
        c,
      );
    }
  }
  function tree(x: number, z: number, h: number) {
    let y = ground(x, z),
      r = h * (0.2 + rand() * 0.15),
      phase = rand() * TAU,
      col = treeColors[(rand() * treeColors.length) | 0];
    cone(x, y - 0.02, z, r * 0.15, h * 0.55, 5, hex('#aa8f76'), phase);
    let layers = rand() < 0.48 ? 2 : 3;
    for (let i = 0; i < layers; i++) {
      let f = i / (layers - 1);
      cone(
        x,
        y + h * (0.12 + 0.43 * f),
        z,
        r * (1 - 0.45 * f) * (Math.sin(x * 5 + z * 7) > 0.5 ? 1.2 : 1),
        h * (0.66 - 0.13 * f),
        Math.sin(x * 2 + z * 3) > 0.65 ? 4 : 5,
        col,
        phase + 0.36 * i,
      );
    }
  }
  for (let k = 0; k < 3600; k++) {
    let x = -19 + rand() * 37,
      z = (rand() - 0.5) * 31,
      d = Math.abs(z - riverCenter(x)) - riverWidth(x),
      y = ground(x, z);
    if (
      d < 0.22 ||
      y - waterHeight(x) > 3.5 ||
      rand() > 0.67 + 0.24 * Math.sin(x * 1.15 + z * 0.8)
    )
      continue;
    let h = 0.22 + rand() * 0.49;
    tree(x, z, Math.sin(x * 3.1 + z * 7.4) > 0.82 ? h * 0.46 : h);
  }
  // A few deliberately placed foreground trees frame both close views.
  for (let [x, s, d, h] of [
    [2, -1, 0.58, 1.28],
    [3, 1, 0.66, 1.38],
    [4.6, -1, 0.46, 0.92],
    [5.1, 1, 0.4, 0.85],
    [7.5, -1, 0.74, 0.92],
    [0.2, 1, 0.75, 1.1],
    [0.8, -1, 0.55, 0.96],
  ])
    tree(x, riverCenter(x) + s * (riverWidth(x) + d), h);
  function rock(x: number, y: number, z: number, r: number, col: number[]) {
    let p = rand() * TAU;
    let base = Array.from({ length: 6 }, (_, i) => {
      let a = p + (i * TAU) / 6;
      return [
        x + Math.cos(a) * r * (0.75 + rand() * 0.3),
        y - r * 0.12,
        z + Math.sin(a) * r * (0.75 + rand() * 0.3),
      ];
    });
    let top = base.map((v) => [
        lerp(x, v[0], 0.55),
        y + r * (0.36 + rand() * 0.43),
        lerp(z, v[2], 0.57),
      ]),
      c = [x - r * 0.13, y + r * 0.74, z + r * 0.1];
    for (let i = 0; i < 6; i++) {
      let j = (i + 1) % 6;
      tri(base[i], base[j], top[i], col);
      tri(
        base[j],
        top[j],
        top[i],
        col.map((v) => v * (0.93 + rand() * 0.13)),
      );
      tri(top[i], top[j], c, col);
    }
  }
  const rocks = ['#a9b0a4', '#c2b8a4', '#8da7a5', '#d0c7b1', '#8e9e9e'].map(
    hex,
  );
  for (let i = 0; i < 350; i++) {
    let x = -12 + rand() * 27,
      s = rand() < 0.5 ? -1 : 1,
      z = riverCenter(x) + s * (riverWidth(x) + 0.015 + rand() * 0.32),
      r = 0.035 + rand() * 0.13 + (rand() < 0.12 ? 0.15 : 0);
    rock(x, ground(x, z) - 0.02, z, r, rocks[i % 5]);
  }
  for (let i = 0; i < 80; i++) {
    let x = -2 + rand() * 13,
      z = riverCenter(x) + (rand() - 0.5) * riverWidth(x) * 1.6;
    rock(x, ground(x, z), z, 0.035 + rand() * 0.09, rocks[i % 5]);
  }
  // Fern-like triangular fronds and grass clusters on near banks.
  for (let i = 0; i < 235; i++) {
    let x = -4 + rand() * 17,
      s = rand() < 0.5 ? -1 : 1,
      z = riverCenter(x) + s * (riverWidth(x) + 0.15 + rand() * 0.7),
      y = ground(x, z),
      h = 0.07 + rand() * 0.19;
    for (let j = 0; j < 5; j++) {
      let a = rand() * TAU,
        dx = Math.cos(a),
        dz = Math.sin(a),
        w = h * 0.11;
      tri(
        [x - dz * w, y, z + dx * w],
        [x + dx * h * 0.62, y + h, z + dz * h * 0.62],
        [x + dz * w, y, z - dx * w],
        hex(j % 2 ? '#96b282' : '#b9c58d'),
      );
    }
  }
  function ribbon(points: number[][], w: number, col: number[]) {
    for (let i = 0; i < points.length - 1; i++) {
      let a = points[i],
        b = points[i + 1],
        dx = b[0] - a[0],
        dz = b[2] - a[2],
        l = Math.hypot(dx, dz) || 1,
        p = [(-dz / l) * w, 0, (dx / l) * w];
      quad(
        a.map((v, j) => v + p[j]),
        b.map((v, j) => v + p[j]),
        b.map((v, j) => v - p[j]),
        a.map((v, j) => v - p[j]),
        col,
        false,
      );
    }
  }
  for (let s of [-1, 1])
    for (let n = 0; n < 2; n++) {
      let pts: number[][] = [],
        x0 = -8.8 + n * 1.65;
      for (let j = 0; j <= 28; j++) {
        let t = j / 28,
          x = x0 + 0.35 * Math.sin(t * 7 + n),
          z = riverCenter(x) + s * (riverWidth(x) + (1 - t) * 4.0);
        pts.push([x, ground(x, z) + 0.055, z]);
      }
      ribbon(pts, 0.035, hex('#75c3bc'));
    }
  group = groups.water;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < 9; j++) {
      let p = (x: number, k: number) => [
        x,
        waterHeight(x) + 0.018,
        riverCenter(x) + riverWidth(x) * (2 * k - 1),
      ];
      let a = p(xs[i], j / 9),
        b = p(xs[i + 1], j / 9),
        c = p(xs[i + 1], (j + 1) / 9),
        d = p(xs[i], (j + 1) / 9);
      let col = mix(hex('#64b2bf'), hex('#a1d9cf'), 0.14 + rand() * 0.55);
      col = mix(col, hex('#5897ad'), smooth(7, 17, xs[i]) * 0.5);
      tri(a, b, d, col, false);
      tri(
        b,
        c,
        d,
        col.map((v) => v * (0.87 + rand() * 0.25)),
        false,
      );
    }
  return groups;
}
// Three deliberately abstract fish; no eyes, mouth or gill outlines.
export const salmonSpecies = [
  {
    name: 'Chinook',
    colors: ['#466862', '#a5b6a8', '#e1d7b9'],
    height: 1.13,
    width: 1.1,
    length: 1.09,
    tail: 1.08,
  },
  {
    name: 'Chum',
    colors: ['#68765b', '#adb8a3', '#e3dac5'],
    height: 0.96,
    width: 0.94,
    length: 1.04,
    tail: 1.05,
  },
  {
    name: 'Coho',
    colors: ['#456a78', '#b7c9c9', '#e8e8d8'],
    height: 1,
    width: 0.97,
    length: 1,
    tail: 0.92,
  },
  {
    name: 'Pink',
    colors: ['#65707b', '#c7b4b0', '#e9d1bc'],
    height: 0.97,
    width: 0.85,
    length: 0.86,
    tail: 1,
  },
  {
    name: 'Sockeye',
    colors: ['#873e38', '#ce745b', '#e8bd93'],
    height: 0.86,
    width: 0.84,
    length: 0.98,
    tail: 1,
  },
];
export function fishMesh(variant = 0) {
  const spec = salmonSpecies[variant];
  const [back, side, belly] = spec.colors.map(hex);
  let positions: number[] = [],
    colors: number[] = [];
  const hash = (a: number, b: number) => {
    let v = Math.sin(a * 127.1 + b * 311.7 + variant * 13.4) * 43758.5453;
    return v - Math.floor(v);
  };
  const rings = [
    [-0.72, 0.035, 0.035],
    [-0.49, 0.1, 0.07],
    [-0.21, 0.18, 0.11],
    [0.1, 0.19, 0.12],
    [0.36, 0.15, 0.095],
    [0.6, 0.085, 0.05],
    [0.72, 0.012, 0.013],
  ].map(([x, h, w], j) =>
    Array.from({ length: 8 }, (_, i) => {
      let a = ((i + 0.3 * (j % 2)) * TAU) / 8;
      return [
        x + (j === 0 || j === 6 ? 0 : (hash(j, i) - 0.5) * 0.055),
        Math.cos(a) * h,
        Math.sin(a) * w,
      ];
    }),
  );
  function face(a: number[], b: number[], c: number[], col: number[]) {
    let n = norm(cross(sub(b, a), sub(c, a)));
    let f = 0.74 + 0.26 * Math.abs(dot(n, norm([-0.3, 0.85, 0.5])));
    for (const p of [a, b, c])
      positions.push(
        p[0] * spec.length,
        p[1] * spec.height * (p[0] < -0.8 ? spec.tail : 1),
        p[2] * spec.width,
      );
    let d = col.map((v) => clamp(v * f));
    colors.push(...d, ...d, ...d);
  }
  for (let j = 0; j < rings.length - 1; j++)
    for (let i = 0; i < 8; i++) {
      let k = (i + 1) % 8,
        q = Math.cos(((i + 0.5) * TAU) / 8),
        c = q > 0 ? mix(side, back, q * 0.9) : mix(side, belly, -q * 0.8);
      c = c.map((v) => v * (0.86 + hash(j, i) * 0.25));
      face(rings[j][i], rings[j + 1][i], rings[j][k], c);
      face(
        rings[j][k],
        rings[j + 1][i],
        rings[j + 1][k],
        mix(c, side, 0.13 + hash(i, j) * 0.2),
      );
    }
  function fin(a: number[], b: number[], c: number[], d: number[]) {
    face(a, b, c, mix(back, side, 0.35));
    face(a, c, d, mix(back, side, 0.65));
  }
  fin([-0.68, 0.04, 0], [-1, 0.22, 0], [-0.88, 0, 0], [-1, -0.22, 0]);
  fin([-0.13, 0.17, 0], [-0.05, 0.33, 0], [0.09, 0.32, 0], [0.2, 0.17, 0]);
  fin([-0.53, 0.1, 0], [-0.43, 0.17, 0], [-0.37, 0.15, 0], [-0.34, 0.12, 0]);
  for (let s of [-1, 1])
    fin(
      [0.28, -0.05, s * 0.08],
      [0.02, -0.21, s * 0.16],
      [0.08, -0.12, s * 0.13],
      [0.2, -0.09, s * 0.1],
    );
  return { positions, colors };
}
// Start at the river, pull back a little, then sink at a fixed point.
// The dive is inside the schematic main river channel, before the bay
// widens (x >= 7) and well away from the lake (x = -7.5).
export const DIVE_X = 6;
const diveZ = riverCenter(DIVE_X);
const nearEye = [3, 1.56, diveZ];
const overviewEye = [DIVE_X, 3, diveZ];
const diveY = waterHeight(DIVE_X) - 0.2;
const pitch = -1.53 / 10.6;

export function normalizeProgress(p: number): number {
  return Number.isFinite(p) ? clamp(p) : 0;
}

export function cameraAt(progress: number) {
  const p = normalizeProgress(progress);
  const retreat = smooth(0, 0.5, p);
  const descent = smooth(0.5, 1, p);
  // No forward approach or yaw rotation. Only the first leg moves
  // horizontally; during the dive the x/z coordinates are invariant.
  const eye = [
    lerp(nearEye[0], overviewEye[0], retreat),
    lerp(lerp(nearEye[1], overviewEye[1], retreat), diveY, descent),
    diveZ,
  ];
  // Keep facing upstream. The slight downward pitch levels out gently
  // during the dive so the underwater fish remain at eye level.
  const heading = norm([-1, lerp(pitch, 0, smooth(0.5, 0.75, p)), 0]);
  // Couple underwater lighting to the actual surface crossing.
  const submerged = smooth(-0.1, 0.19, waterHeight(DIVE_X) - eye[1]);
  return {
    eye,
    look: eye.map((v, j) => v + heading[j]),
    fov: 67,
    waterOpacity: lerp(1, 0.25, submerged),
    underwater: submerged,
  };
}
/** How far (px) the view moves up on a phone, where the reading card covers the lower half. */
export function phoneShift(progress: number, w: number, h: number) {
  return w < 640 ? h * 0.118 * (1 - smooth(0.6, 0.85, progress)) : 0;
}
export const landmarks: {
  id: Landmark;
  name: string;
  x: number;
  y: number;
  z: number;
  desc: string;
}[] = [
  {
    id: 'headwaters',
    name: 'Mountain headwaters',
    x: -12.8,
    z: 2.1,
    y: 3.6,
    desc: 'Mountain streams feed the lake. Schematic landscape.',
  },
  {
    id: 'lake',
    name: 'Cowichan Lake',
    x: -7.5,
    z: riverCenter(-7.5),
    y: waterHeight(-7.5) + 0.2,
    desc: 'Water collects here before entering the river.',
  },
  {
    id: 'river',
    name: 'Cowichan River',
    x: -1.0,
    z: riverCenter(-1.0),
    y: waterHeight(-1.0) + 0.18,
    desc: 'Water flows from Cowichan Lake through the valley toward Cowichan Bay.',
  },
  {
    id: 'bay',
    name: 'Cowichan Bay',
    x: 12,
    z: riverCenter(12),
    y: waterHeight(12) + 0.24,
    desc: 'The river reaches the Salish Sea.',
  },
];

export function paintSky(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  light: Light,
  under: boolean,
  t = 0,
) {
  const g = c.createLinearGradient(0, 0, 0, h);
  let colors = under
    ? ['#8fc9c6', '#569eab', '#397a90']
    : light === 'night'
      ? ['#20364f', '#52718a', '#75919e']
      : light === 'dawn'
        ? ['#e8bdb4', '#f2dbbe', '#9dbfc6']
        : ['#a8d8ef', '#e3f3f9', '#b9dbe9'];
  colors.forEach((v, i) => g.addColorStop([0, 0.48, 1][i], v));
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  if (under) return;
  if (light !== 'night') {
    c.save();
    for (let i = 0; i < 5; i++) {
      const cx = w * (((0.09 + i * 0.217 + t * 0.002) % 1.15) - 0.07),
        cy = h * (0.09 + 0.035 * (i % 3)),
        r = Math.min(w, h) * (0.045 + 0.012 * (i % 2));
      c.globalAlpha = light === 'day' ? 0.32 : 0.23;
      c.fillStyle = light === 'dawn' ? '#fff0dc' : '#f7fcfc';
      c.beginPath();
      c.moveTo(cx - r * 2, cy + r * 0.15);
      c.lineTo(cx - r * 1.3, cy - r * 0.18);
      c.lineTo(cx - r * 0.8, cy - r * 0.55);
      c.lineTo(cx - r * 0.2, cy - r * 0.48);
      c.lineTo(cx + r * 0.35, cy - r * 0.74);
      c.lineTo(cx + r, cy - r * 0.33);
      c.lineTo(cx + r * 1.8, cy + r * 0.12);
      c.closePath();
      c.fill();
      c.globalAlpha = 0.15;
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(cx - r * 1.3, cy - r * 0.18);
      c.lineTo(cx - r * 0.2, cy - r * 0.48);
      c.lineTo(cx + r * 0.35, cy - r * 0.74);
      c.lineTo(cx + r, cy - r * 0.33);
      c.lineTo(cx + r * 0.5, cy + r * 0.02);
      c.closePath();
      c.fill();
    }
    c.restore();
  }
  let x = w * 0.73,
    y = h * 0.13,
    rad = Math.max(13, Math.min(w, h) * 0.044);
  c.save();
  if (light === 'night') {
    let glow = c.createRadialGradient(x, y, rad * 0.4, x, y, rad * 2.5);
    glow.addColorStop(0, '#e3effa55');
    glow.addColorStop(1, '#e3effa00');
    c.fillStyle = glow;
    c.fillRect(x - rad * 3, y - rad * 3, rad * 6, rad * 6);
    c.beginPath();
    c.arc(x, y, rad, 0.65, 4.9);
    c.quadraticCurveTo(
      x - rad * 0.4,
      y - rad * 0.12,
      x + rad * Math.cos(0.65),
      y + rad * Math.sin(0.65),
    );
    c.fillStyle = '#e4eef7';
    c.fill();
    for (let i = 0; i < 24; i++) {
      let sx = w * (0.36 + ((i * 67) % 61) / 100),
        sy = h * (0.025 + ((i * 19) % 20) / 100);
      if (Math.hypot(sx - x, sy - y) < rad * 1.8) continue;
      c.fillStyle = i % 3 ? '#d7e9f5a0' : '#f0f6ff';
      c.fillRect(sx, sy, 1.3, 1.3);
    }
  } else {
    let glow = c.createRadialGradient(x, y, rad * 0.45, x, y, rad * 3);
    glow.addColorStop(0, '#fff1bcb0');
    glow.addColorStop(1, '#fff1bc00');
    c.fillStyle = glow;
    c.fillRect(x - rad * 3, y - rad * 3, rad * 6, rad * 6);
    c.beginPath();
    c.arc(x, y, rad, 0, Math.PI * 2);
    c.fillStyle = light === 'dawn' ? '#ffd8a2' : '#fff6d4';
    c.fill();
  }
  c.restore();
}
