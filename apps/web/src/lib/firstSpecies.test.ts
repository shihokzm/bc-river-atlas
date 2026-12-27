import { describe, expect, it } from 'vitest';
import { firstSpecies } from './firstSpecies';

const record = (species: string) => ({
  species,
  sourceTitle: '',
  sourceUrl: '',
  note: null,
  latestCountedYear: 2024,
});

describe('firstSpecies', () => {
  it('takes the first species in the list', () => {
    expect(firstSpecies([record('Chum'), record('Coho')])).toBe('Chum');
  });

  it('skips a species that has no fish model', () => {
    expect(firstSpecies([record('Steelhead'), record('Pink')])).toBe('Pink');
  });

  it('is null when nothing is recorded', () => {
    expect(firstSpecies([])).toBeNull();
  });
});
