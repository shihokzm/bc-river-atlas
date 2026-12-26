export type StationIngest = {
  stationNumber: string;
  lastSuccessfulIngestAt: string | null;
};

// The time that is true for every station: the oldest one, or null when a
// station has never succeeded. So one failing station never looks fresh.
export function oldestIngest(stations: StationIngest[]): string | null {
  let oldest: string | null = null;
  for (const { lastSuccessfulIngestAt: at } of stations) {
    if (at === null) return null;
    if (oldest === null || Date.parse(at) < Date.parse(oldest)) oldest = at;
  }
  return oldest;
}
