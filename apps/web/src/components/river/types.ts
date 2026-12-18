export type Light = 'day' | 'dawn' | 'night';
export type Species = 'Chinook' | 'Chum' | 'Coho' | 'Pink' | 'Sockeye';
export type Landmark = 'headwaters' | 'lake' | 'river' | 'bay';
export interface RiverSceneProps {
  progress: number;
  light: Light;
  selectedSpecies: Species | null;
  reducedMotion: boolean;
  onLandmarkSelect?: (landmark: Landmark) => void;
}
export const VIEW_PROGRESS = {
  river: 0,
  watershed: 0.5,
  underwater: 1,
} as const;
