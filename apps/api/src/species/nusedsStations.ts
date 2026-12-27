// A place in NuSEDS. The name alone is not enough: SEYMOUR RIVER, for example,
// is a different river in areas 11, 28A and 29K.
export type NusedsPlace = { waterbody: string; area: string };

// Which NuSEDS places belong to each ECCC hydrometric station.
// Both values must match the WATERBODY and AREA columns in the NuSEDS CSV
// (case and surrounding spaces are ignored). Check the CSV before adding one.
export const NUSEDS_PLACES: Record<string, NusedsPlace[]> = {
  '08HA011': [{ waterbody: 'COWICHAN RIVER', area: '18' }],
  '08HB034': [{ waterbody: 'NANAIMO RIVER', area: '17' }],
  '08HB002': [{ waterbody: 'ENGLISHMAN RIVER', area: '14S' }],
  '08GA031': [{ waterbody: 'CAPILANO RIVER', area: '28A' }],
};
