import type {
  StyleSpecification,
  ExpressionSpecification,
  Map as MapboxMap,
} from 'mapbox-gl';
import type { Light, Palette } from './types';
import { ATLAS_FILES, IMAGE_CORNERS } from './atlasData';

export const PALETTES: Record<Light, Palette> = {
  day: {
    land: ['#e6e6b8', '#ccdcab', '#a2c497', '#76a487', '#507f72', '#46766e'],
    water: '#84bfce',
    coast: '#c6ede0',
    edge: '#f1ebc7',
    ink: '#23483f',
    sea: '#356e78',
    river: '#197881',
    paper: '#fffbea',
    rose: '#cf6748',
    light: '#f4f3d6',
  },
  dawn: {
    land: ['#ffe4c4', '#ebd7aa', '#c6c598', '#93aa8d', '#707e81', '#5a6774'],
    water: '#94becb',
    coast: '#f3e3cf',
    edge: '#fff0d8',
    ink: '#503e48',
    sea: '#4e6574',
    river: '#406e90',
    paper: '#fff0dd',
    rose: '#c3624d',
    light: '#fbebd9',
  },
  night: {
    land: ['#7b978b', '#577e78', '#426768', '#305159', '#233e4b', '#1b3443'],
    water: '#1e405b',
    coast: '#569298',
    edge: '#7eada7',
    ink: '#fff2d6',
    sea: '#a4d0d7',
    river: '#92ded5',
    paper: '#244453',
    rose: '#ffaf83',
    light: '#142d38',
  },
};

const hexToRgb = (h: string) =>
  [1, 3, 5].map((j) => parseInt(h.slice(j, j + 2), 16));

/**
 * relief.png and tide.png store derived values (slope facets, distance from
 * shore), not photographs. This colours them with the palette and returns a
 * data URL for a Mapbox image source.
 */
export async function pigment(
  url: string,
  p: Palette,
  coast: boolean,
): Promise<string> {
  const im = new Image();
  im.src = url;
  await im.decode();
  const c = document.createElement('canvas');
  c.width = im.width;
  c.height = im.height;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.drawImage(im, 0, 0);
  const image = ctx.getImageData(0, 0, c.width, c.height);
  const a = image.data;
  const lut = Array.from({ length: 256 }, (_, k) => {
    if (coast)
      return [...hexToRgb(p.coast), Math.min(225, Math.round(k * 3.65))];
    const t = Math.min(5, (k * 5) / 126);
    const n = Math.min(4, Math.floor(t));
    const lo = hexToRgb(p.land[n]);
    const hi = hexToRgb(p.land[n + 1]);
    return [...lo.map((v, i) => Math.round(v + (hi[i] - v) * (t - n))), 255];
  });
  for (let i = 0; i < a.length; i += 4) {
    const r = lut[a[i]];
    a[i] = r[0];
    a[i + 1] = r[1];
    a[i + 2] = r[2];
    a[i + 3] = r[3];
  }
  ctx.putImageData(image, 0, 0);
  return c.toDataURL();
}

const zoom = (...stops: number[]) =>
  [
    'interpolate',
    ['linear'],
    ['zoom'],
    ...stops,
  ] as unknown as ExpressionSpecification;
const round = { 'line-cap': 'round', 'line-join': 'round' } as const;

export function atlasStyle(
  p: Palette,
  land: string,
  coast: string,
): StyleSpecification {
  const geo = (data: string) => ({
    type: 'geojson' as const,
    data,
    tolerance: 0.16,
    buffer: 96,
  });
  return {
    version: 8,
    name: 'Cowichan · River Atlas',
    sources: {
      slope: { type: 'image', url: land, coordinates: IMAGE_CORNERS },
      tide: { type: 'image', url: coast, coordinates: IMAGE_CORNERS },
      water: geo(ATLAS_FILES.water),
      rivers: geo(ATLAS_FILES.rivers),
      ripples: geo(ATLAS_FILES.waves),
    },
    layers: [
      {
        id: 'lowlands',
        type: 'background',
        paint: { 'background-color': p.land[1] },
      },
      {
        id: 'paint',
        type: 'raster',
        source: 'slope',
        paint: {
          'raster-fade-duration': 0,
          'raster-opacity': zoom(8, 1, 10, 1, 12, 0.78),
        },
      },
      {
        id: 'sea',
        type: 'fill',
        source: 'water',
        paint: { 'fill-color': p.water, 'fill-antialias': true },
      },
      {
        id: 'shallows',
        type: 'raster',
        source: 'tide',
        paint: {
          'raster-fade-duration': 0,
          'raster-opacity': zoom(8, 0.94, 9, 0.82, 11.6, 0.15),
        },
      },
      {
        id: 'shore',
        type: 'line',
        source: 'water',
        layout: round,
        paint: {
          'line-color': p.edge,
          'line-opacity': 0.68,
          'line-width': zoom(7, 0.42, 9, 1.05, 12, 1.45),
        },
      },
      {
        id: 'bank',
        type: 'line',
        source: 'rivers',
        layout: round,
        paint: {
          'line-color': p.edge,
          'line-width': zoom(7, 3.4, 9, 5.5, 12, 9),
          'line-opacity': 0.94,
        },
      },
      {
        id: 'river',
        type: 'line',
        source: 'rivers',
        layout: round,
        paint: {
          'line-color': p.river,
          'line-width': zoom(7, 1.75, 9, 3.2, 12, 6),
        },
      },
      {
        id: 'hit',
        type: 'line',
        source: 'rivers',
        layout: round,
        paint: { 'line-width': 24, 'line-opacity': 0 },
      },
    ],
  };
}

/** Small wave marks drawn as images, in three sizes. */
function waveImage(p: Palette, k: number) {
  const c = document.createElement('canvas');
  c.width = 120;
  c.height = 90;
  const g = c.getContext('2d')!;
  g.scale(3, 3);
  g.fillStyle = p.edge;
  for (const [x, y, w] of [
    [9, 14, 12 + k * 3],
    [16, 17, 9],
    [6, 17, 6],
  ].slice(0, k + 1)) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + w * 0.43, y - 0.85);
    g.lineTo(x + w, y);
    g.lineTo(x + w * 0.48, y + 0.7);
    g.closePath();
    g.fill();
  }
  return g.getImageData(0, 0, c.width, c.height);
}

export function addWaves(map: MapboxMap, p: Palette) {
  for (let k = 0; k < 3; k++) {
    const id = 'ripples' + k;
    if (map.hasImage(id)) map.removeImage(id);
    map.addImage(id, waveImage(p, k), { pixelRatio: 3 });
  }
  map.addLayer(
    {
      id: 'ripples',
      type: 'symbol',
      source: 'ripples',
      layout: {
        'icon-image': ['concat', 'ripples', ['to-string', ['get', 'kind']]],
        'icon-size': zoom(6, 0.42, 9, 0.93, 11, 1.15),
        'icon-allow-overlap': true,
        'icon-pitch-alignment': 'viewport',
        'icon-rotation-alignment': 'viewport',
      },
      paint: { 'icon-opacity': zoom(6, 0, 7.8, 0.68, 9.8, 0.66, 11, 0) },
    },
    'bank',
  );
}
