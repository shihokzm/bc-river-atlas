import type { AtlasRiver } from './types';

/** Static files in apps/web/public/map. */
export const ATLAS_FILES = {
  water: '/map/water.json',
  rivers: '/map/rivers.json',
  towns: '/map/towns.json',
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

/** Southern Vancouver Island to Vancouver. */
export const MAX_BOUNDS: [[number, number], [number, number]] = [
  [-125.37, 47.93],
  [-121.95, 49.61],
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
    camera: { center: [-123.853, 48.795], zoom: 10.8, pitch: 45 },
  },
];

/** Label anchor in the Strait of Georgia, part of the Salish Sea. */
export const SEA_LABEL = {
  name: 'Salish Sea',
  at: [-123.51, 49.129] as [number, number],
};

export const MAJOR_TOWNS = ['Vancouver', 'Victoria'];

/** Labels that sit away from the river line and the station marker. */
export const LABEL_PLACEMENT: Record<string, 'above' | 'belowLeft'> = {
  Duncan: 'belowLeft',
  'Lake Cowichan': 'above',
};

/** Overview camera that fits the island on wide and narrow screens. */
export function overviewCamera(w: number, h: number) {
  const narrow = w / h < 1;
  const scale = Math.max(0.44 * h, 0.344 * w, Math.min(0.805 * h, 0.685 * w));
  return {
    center: (narrow ? [-123.625, 48.825] : [-123.715, 48.758]) as [
      number,
      number,
    ],
    pitch: narrow ? 18 : 36,
    bearing: 0,
    zoom: Math.max(6.7, Math.min(10.15, Math.log2((scale * 360) / 512))),
  };
}
