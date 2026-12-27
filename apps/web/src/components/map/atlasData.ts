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
  return [southWest, [east, w < 640 ? north + 0.75 : north]];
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
    label: 'above',
  },
  {
    id: 'nanaimo',
    name: 'Nanaimo River',
    stationNumber: '08HB034',
    station: [-123.88694, 49.06861],
    landmarks: { river: 'Nanaimo River' },
    label: 'right',
  },
  {
    id: 'englishman',
    name: 'Englishman River',
    stationNumber: '08HB002',
    station: [-124.28527, 49.31611],
    landmarks: { river: 'Englishman River' },
    label: 'right',
  },
  {
    id: 'capilano',
    name: 'Capilano River',
    stationNumber: '08GA031',
    station: [-123.11095, 49.35795],
    landmarks: { river: 'Capilano River' },
    label: 'above',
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
    const top = 372;
    const bottom = 80;
    const left = 25;
    const right = 88;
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
  // Capilano is the river nearest to the top right corner.
  const [lng, lat] = RIVERS.find((r) => r.id === 'capilano')!.station;
  if (w / h < 1) {
    // A tablet held upright: the rivers sit above the text.
    const scale = Math.max(0.383 * h, 0.536 * w);
    return {
      // Its name needs 104px on the right.
      center: [Math.max(-123.853, lng - (w / 2 - 104) / scale), 48.98] as [
        number,
        number,
      ],
      pitch: 0,
      bearing: 0,
      zoom: zoomFor(scale),
    };
  }
  const zoom = 8.017 + Math.log2(Math.max(w / 1360, h / 844));
  // On a low screen its name must stay below the buttons at the top.
  const tallScale = ((512 * 2 ** zoom) / 360) * 1.527;
  // A phone on its side: the rivers move up, clear of the credits.
  if (h < 500)
    return {
      center: [-123.947, lat - (h / 2 - 140) / tallScale] as [number, number],
      pitch: 0,
      bearing: 0,
      zoom,
    };
  return {
    center: [-123.947, Math.max(49.037, lat - (h / 2 - 176) / tallScale)] as [
      number,
      number,
    ],
    pitch: 0,
    bearing: 0,
    zoom,
  };
}
