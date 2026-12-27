export type Light = 'day' | 'dawn' | 'night';
export type Species = 'Chinook' | 'Chum' | 'Coho' | 'Pink' | 'Sockeye';
export type Landmark = 'headwaters' | 'lake' | 'river' | 'bay';
export interface RiverSceneProps {
  progress: number;
  light: Light;
  selectedSpecies: Species | null;
  reducedMotion: boolean;
  /** Names for this river. A place without a name gets no label. */
  landmarkNames: Partial<Record<Landmark, string>>;
  onLandmarkSelect?: (landmark: Landmark) => void;
}
export const VIEW_PROGRESS = {
  river: 0,
  watershed: 0.5,
  underwater: 1,
} as const;
