export type Light = "day" | "dawn" | "night";
/** "overview" shows southern BC. Any other value is a river id from RIVERS. */
export type AtlasFocus = "overview" | string;

export interface AtlasMapProps {
  light: Light;
  focus: AtlasFocus;
  reducedMotion: boolean;
  /** Called with a river id when its marker or line is clicked. */
  onSelectRiver?: (id: string) => void;
}

export interface AtlasRiver {
  id: string;
  name: string;
  stationNumber: string;
  /** [lng, lat] of the hydrometric station marker. */
  station: [number, number];
  /** Camera used when the parent sets focus to this river. */
  camera: { center: [number, number]; zoom: number; pitch: number };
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
  paper: string;
  rose: string;
  light: string;
}
