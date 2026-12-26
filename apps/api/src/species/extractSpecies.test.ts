import { describe, it, expect } from 'vitest';
import { extractSpecies } from './extractSpecies';
import { NUSEDS_PLACES } from './nusedsStations';

const COWICHAN = [{ waterbody: 'COWICHAN RIVER', area: '18' }];

const row = (overrides: Record<string, string>) => ({
  WATERBODY: 'COWICHAN RIVER',
  AREA: '18',
  SPECIES: 'Coho',
  ANALYSIS_YR: '2020',
  NATURAL_SPAWNERS_TOTAL: '100',
  TOTAL_RETURN_TO_RIVER: '',
  ...overrides,
});

describe('extractSpecies', () => {
  it('returns an empty list when there are no rows', () => {
    expect(extractSpecies([], COWICHAN)).toEqual([]);
  });

  it('keeps only rows for the given waterbody', () => {
    const rows = [
      row({}),
      row({ WATERBODY: 'KOKSILAH RIVER', SPECIES: 'Chum' }),
    ];
    expect(extractSpecies(rows, COWICHAN)).toEqual([
      { species: 'Coho', latestYear: 2020 },
    ]);
  });

  it('keeps rivers with the same name in other areas apart', () => {
    const rows = [
      row({ WATERBODY: 'SEYMOUR RIVER', AREA: '11', SPECIES: 'Chum' }),
      row({ WATERBODY: 'SEYMOUR RIVER', AREA: '28A', SPECIES: 'Coho' }),
      row({ WATERBODY: 'SEYMOUR RIVER', AREA: '29K', SPECIES: 'Sockeye' }),
      row({ WATERBODY: 'SEYMOUR RIVER', AREA: '28', SPECIES: 'Pink' }),
      row({ WATERBODY: 'SEYMOUR RIVER', AREA: '', SPECIES: 'Chinook' }),
    ];
    expect(
      extractSpecies(rows, [{ waterbody: 'SEYMOUR RIVER', area: '28A' }]),
    ).toEqual([{ species: 'Coho', latestYear: 2020 }]);
  });

  it('does not mix the name of one place with the area of another', () => {
    const places = [
      { waterbody: 'NANAIMO RIVER', area: '17' },
      { waterbody: 'ENGLISHMAN RIVER', area: '14S' },
    ];
    const rows = [row({ WATERBODY: 'NANAIMO RIVER', AREA: '14S' })];
    expect(extractSpecies(rows, places)).toEqual([]);
  });

  it('does not match longer names, such as the upper river', () => {
    const rows = [
      row({ WATERBODY: 'NANAIMO RIVER - UPPER', AREA: '17' }),
      row({ WATERBODY: 'NORTH NANAIMO RIVER', AREA: '17' }),
    ];
    expect(extractSpecies(rows, NUSEDS_PLACES['08HB034']!)).toEqual([]);
  });

  it('keeps an old year as it is', () => {
    const rows = [
      row({
        WATERBODY: 'CAPILANO RIVER',
        AREA: '28A',
        SPECIES: 'Sockeye',
        ANALYSIS_YR: '1983',
      }),
    ];
    expect(extractSpecies(rows, NUSEDS_PLACES['08GA031']!)).toEqual([
      { species: 'Sockeye', latestYear: 1983 },
    ]);
  });

  it('ignores rows where no fish were counted', () => {
    const rows = [
      row({ SPECIES: 'Pink', NATURAL_SPAWNERS_TOTAL: '0' }),
      row({ SPECIES: 'Sockeye', NATURAL_SPAWNERS_TOTAL: '' }),
    ];
    expect(extractSpecies(rows, COWICHAN)).toEqual([]);
  });

  it('counts a species when only the total return has a number', () => {
    const rows = [
      row({ NATURAL_SPAWNERS_TOTAL: '', TOTAL_RETURN_TO_RIVER: '50' }),
    ];
    expect(extractSpecies(rows, COWICHAN)).toEqual([
      { species: 'Coho', latestYear: 2020 },
    ]);
  });

  it('lists each species once with its latest counted year, sorted by name', () => {
    const rows = [
      row({ SPECIES: 'Coho', ANALYSIS_YR: '2018' }),
      row({ SPECIES: 'Coho', ANALYSIS_YR: '2022' }),
      row({
        SPECIES: 'Coho',
        ANALYSIS_YR: '2024',
        NATURAL_SPAWNERS_TOTAL: '0',
      }),
      row({ SPECIES: 'Chinook', ANALYSIS_YR: '2021' }),
    ];
    expect(extractSpecies(rows, COWICHAN)).toEqual([
      { species: 'Chinook', latestYear: 2021 },
      { species: 'Coho', latestYear: 2022 },
    ]);
  });

  it('matches waterbody names regardless of case and spaces', () => {
    const rows = [row({ WATERBODY: ' Cowichan River ' })];
    expect(
      extractSpecies(rows, [{ waterbody: 'cowichan river', area: '18' }]),
    ).toEqual([{ species: 'Coho', latestYear: 2020 }]);
  });
});
