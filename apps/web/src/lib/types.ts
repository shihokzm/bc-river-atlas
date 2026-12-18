export type LatestObservation = {
  stationNumber: string;
  observedAt: string;
  level: number | null;
  discharge: number | null;
  levelSymbol: string | null;
  dischargeSymbol: string | null;
};

export type RangePoint = {
  observedAt: string;
  level: number | null;
  discharge: number | null;
};

export type ObservationRange = {
  stationNumber: string;
  from: string;
  to: string;
  resolution: string;
  points: RangePoint[];
};

export type SpeciesRecord = {
  species: string;
  sourceTitle: string;
  sourceUrl: string;
  note: string | null;
  latestCountedYear: number | null;
};

export type StationSpecies = {
  note: any;
  sourceUrl: any;
  sourceTitle: any;
  latestCountedYear: string;
  stationNumber: string;
  species: SpeciesRecord[];
};
