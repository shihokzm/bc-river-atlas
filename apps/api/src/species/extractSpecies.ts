import type { NusedsPlace } from './nusedsStations';

// One row of the NuSEDS CSV. Every value arrives as text, and empty cells are ''.
export type NusedsRow = Record<string, string>;

export type SpeciesFound = {
  species: string;
  // The most recent year in which NuSEDS counted at least one fish.
  latestYear: number;
};

// Reads a count from a NuSEDS cell. Empty or non-numeric cells are "no count",
// not zero, so they never make a species look present.
function toCount(value: string | undefined): number | null {
  if (value === undefined || value.trim() === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

const clean = (value: string | undefined) => (value ?? '').trim().toUpperCase();

// True when the row belongs to one of the places: WATERBODY and AREA must both match.
export function isInPlaces(row: NusedsRow, places: NusedsPlace[]): boolean {
  return places.some(
    (place) =>
      clean(row.WATERBODY) === clean(place.waterbody) &&
      clean(row.AREA) === clean(place.area),
  );
}

// Lists the species that NuSEDS records with at least one counted fish
// in any of the given places.
export function extractSpecies(
  rows: NusedsRow[],
  places: NusedsPlace[],
): SpeciesFound[] {
  const latestBySpecies = new Map<string, number>();

  for (const row of rows) {
    if (!isInPlaces(row, places)) continue;

    const spawners = toCount(row.NATURAL_SPAWNERS_TOTAL);
    const returns = toCount(row.TOTAL_RETURN_TO_RIVER);
    const counted = (spawners ?? 0) > 0 || (returns ?? 0) > 0;
    if (!counted) continue;

    const species = (row.SPECIES ?? '').trim();
    const year = Number(row.ANALYSIS_YR);
    if (species === '' || !Number.isInteger(year)) continue;

    const previous = latestBySpecies.get(species);
    if (previous === undefined || year > previous) {
      latestBySpecies.set(species, year);
    }
  }

  return [...latestBySpecies.entries()]
    .map(([species, latestYear]) => ({ species, latestYear }))
    .sort((a, b) => a.species.localeCompare(b.species));
}
