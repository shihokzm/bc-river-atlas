import type { Species } from '@/src/components/river';
import type { SpeciesRecord } from './types';

// RiverScene can draw only these fish models. Species per river come from /species.
const FISH_MODELS: Species[] = ['Chinook', 'Chum', 'Coho', 'Pink', 'Sockeye'];

export function toFishModel(name: string): Species | null {
  return FISH_MODELS.find((s) => s === name) ?? null;
}

/** The fish shown before the visitor chooses one: the first in the list that has a model. */
export function firstSpecies(records: SpeciesRecord[]): Species | null {
  for (const { species } of records) {
    const model = toFishModel(species);
    if (model) return model;
  }
  return null;
}
