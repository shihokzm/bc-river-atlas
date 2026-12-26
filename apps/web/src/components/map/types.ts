import type { Landmark } from '@/src/components/river';

export type Light = 'day' | 'dawn' | 'night';
/** "overview" shows southern BC. Any other value is a river id from RIVERS. */
export type AtlasFocus = 'overview' | string;
export interface AtlasMapProps {
  light: Light;
  focus: AtlasFocus;
  reducedMotion: boolean;
  flight?: number;
  /** The river whose name looks pressed or pointed at. */
  activeRiver?: string | null;
  onSelectRiver?: (id: string) => void;
  /** The mouse or the keyboard is on a river. Null when it leaves. */
  onPreviewRiver?: (id: string | null) => void;
}

export interface AtlasRiver {
  id: string;
  name: string;
  stationNumber: string;
  /** [lng, lat] of the hydrometric station marker. */
  station: [number, number];
  /** Names for the river view. A place without a name here gets no label. */
  landmarks: Partial<Record<Landmark, string>>;
  /** Which side of the pin the name sits on. */
  label: 'above' | 'below' | 'left' | 'right';
  /** Camera used when the parent sets focus to this river. */
  camera: { center: [number, number]; zoom: number; pitch: number };
}

export interface PlaceLabel {
  name: string;
  at: [number, number];
  side: 'below' | 'right';
}

export interface AreaLabel {
  name: string;
  at: [number, number];
  /** Degrees, clockwise. */
  angle: number;
  kind: 'sea' | 'land';
}

export interface Palette {
  /** Six colours from low to high slope value. */
  land: string[];
  water: string;
  coast: string;
  edge: string;
  ink: string;
  sea: string;
  river: string;
  light: string;
}
