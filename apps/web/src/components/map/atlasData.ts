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
export const MAX_BOUNDS: [[number, number], [number, number]] = [
  [-125.859375, 47.517201],
  [-120.9375, 49.837982],
];

/**
 * Rivers shown on the map. To add a river, add an entry here and a feature
 * with the same id in public/atlas/rivers.json.
 */
export const RIVERS: AtlasRiver[] = [
  {
    id: 'cowichan',
    name: 'Cowichan River',
    stationNumber: '08HA011',
    // Taken from the prototype. Verify against ECCC station metadata.
    station: [-123.71447, 48.77308],
    label: 'above',
    camera: { center: [-123.853, 48.795], zoom: 10.8, pitch: 45 },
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

/** Overview camera. On a wide screen it matches the design (1360 x 844). */
export function overviewCamera(w: number, h: number) {
  if (w / h < 1) {
    const scale = Math.max(0.44 * h, 0.685 * w);
    return {
      center: [-123.625, 48.825] as [number, number],
      pitch: 18,
      bearing: 0,
      zoom: Math.max(6.7, Math.min(10.15, Math.log2((scale * 360) / 512))),
    };
  }
  return {
    center: [-123.947, 49.037] as [number, number],
    pitch: 0,
    bearing: 0,
    zoom: 8.017 + Math.log2(Math.max(w / 1360, h / 844)),
  };
}
