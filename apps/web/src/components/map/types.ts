import type { Landmark } from '@/src/components/river';

export type Light = 'day' | 'dawn' | 'night';
export interface AtlasMapProps {
  light: Light;
  /** The river whose name looks pressed or pointed at. */
  activeRiver?: string | null;
  onSelectRiver?: (id: string) => void;
  /** The mouse or the keyboard is on a river. Null when it leaves. */
  onPreviewRiver?: (id: string | null) => void;
  /** The map cannot be shown. The parent shows the rivers as a list. */
  onProblem?: (message: string) => void;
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
