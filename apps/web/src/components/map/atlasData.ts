import type { AreaLabel, AtlasRiver, PlaceLabel } from './types';

/** Static files in apps/web/public/map. */
export const ATLAS_FILES = {
  water: '/map/water.json',
  rivers: '/map/rivers.json',
  waves: '/map/waves.json',
  relief: '/map/relief.png',
  tide: '/map/tide.png',
};

/** Corners of relief.png and tide.png: top-left, top-right, bottom-right, bottom-left. */
export const IMAGE_CORNERS: [
  [number, number],
  [number, number],
  [number, number],
  [number, number],
] = [
  [-125.859375, 49.837982],
  [-120.9375, 49.837982],
  [-120.9375, 47.517201],
  [-125.859375, 47.517201],
];

/** The area that the two images cover. */
const IMAGE_BOUNDS: [[number, number], [number, number]] = [
  [-125.859375, 47.517201],
  [-120.9375, 49.837982],
];

/**
 * How far the map can move. A short phone needs a little more room at the top,
 * where the fade behind the text hides the end of the images.
 */
export function maxBounds(w: number): [[number, number], [number, number]] {
  const [southWest, [east, north]] = IMAGE_BOUNDS;
  return [southWest, [east, w < 640 ? north + 0.45 : north]];
}

/**
 * Rivers shown on the map. To add a river, add an entry here and a feature
 * with the same id in public/map/rivers.json. The station coordinates come from
 * the ECCC station list (see public/map/README.md).
 */
export const RIVERS: AtlasRiver[] = [
  {
    id: 'cowichan',
    name: 'Cowichan River',
    stationNumber: '08HA011',
    station: [-123.71447, 48.77308],
    landmarks: {
      headwaters: 'Mountain headwaters',
      lake: 'Cowichan Lake',
      river: 'Cowichan River',
      bay: 'Cowichan Bay',
    },
    // Above would cover the Chemainus pin.
    label: 'below',
    camera: { center: [-123.853, 48.795], zoom: 10.8, pitch: 45 },
  },
  {
    id: 'nanaimo',
    name: 'Nanaimo River',
    stationNumber: '08HB034',
    station: [-123.88694, 49.06861],
    landmarks: { river: 'Nanaimo River' },
    label: 'above',
    camera: { center: [-124.13, 49.09], zoom: 10.3, pitch: 45 },
  },
  {
    id: 'englishman',
    name: 'Englishman River',
    stationNumber: '08HB002',
    station: [-124.28527, 49.31611],
    landmarks: { river: 'Englishman River' },
    label: 'right',
    camera: { center: [-124.4, 49.265], zoom: 10.8, pitch: 45 },
  },
  {
    id: 'chemainus',
    name: 'Chemainus River',
    stationNumber: '08HA001',
    station: [-123.70464, 48.87836],
    landmarks: { river: 'Chemainus River' },
    label: 'above',
    camera: { center: [-123.92, 48.89], zoom: 10.5, pitch: 45 },
  },
];

/** Towns shown on the map, and where the name sits from the dot. */
export const TOWNS: PlaceLabel[] = [
  { name: 'Vancouver', at: [-123.113952, 49.260872], side: 'below' },
  { name: 'North Vancouver', at: [-123.0724, 49.32], side: 'right' },
  { name: 'Victoria', at: [-123.364953, 48.428318], side: 'below' },
];

/** Names written across the map, turned to follow the land and the water. */
export const AREAS: AreaLabel[] = [
  { name: 'Salish Sea', at: [-123.431, 49.06], angle: 32, kind: 'sea' },
  { name: 'Vancouver Island', at: [-124.319, 48.907], angle: 26, kind: 'land' },
];

/**
 * Overview camera. On a wide screen it matches the design (1360 x 844). On a
 * phone every river pin sits between the text at the top and the credits.
 */
export function overviewCamera(w: number, h: number) {
  const zoomFor = (pixelsPerDegree: number) =>
    Math.max(6.7, Math.min(10.15, Math.log2((pixelsPerDegree * 360) / 512)));
  if (w < 640 && w / h < 1) {
    const lngs = RIVERS.map((r) => r.station[0]);
    const lats = RIVERS.map((r) => r.station[1]);
    const [west, east] = [Math.min(...lngs), Math.max(...lngs)];
    const [south, north] = [Math.min(...lats), Math.max(...lats)];
    // Room (px) for the text, and for the names around the pins.
    const top = 325;
    const bottom = 126;
    const left = 25;
    const right = 95;
    // One degree of latitude is this much taller than one of longitude here.
    const tall = 1.527;
    const scale = Math.min(
      Math.max(120, h - top - bottom) / ((north - south) * tall),
      (w - left - right) / (east - west),
    );
    return {
      center: [
        (west + east) / 2 + (right - left) / 2 / scale,
        north - (h / 2 - top) / (scale * tall),
      ] as [number, number],
      pitch: 0,
      bearing: 0,
      zoom: zoomFor(scale),
    };
  }
  if (w / h < 1) {
    return {
      center: [-123.87, 48.85] as [number, number],
      pitch: 18,
      bearing: 0,
      zoom: zoomFor(Math.max(0.44 * h, 0.685 * w)),
    };
  }
  return {
    center: [-123.947, 49.037] as [number, number],
    pitch: 0,
    bearing: 0,
    zoom: 8.017 + Math.log2(Math.max(w / 1360, h / 844)),
  };
}
