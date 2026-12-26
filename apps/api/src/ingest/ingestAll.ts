import { ingestStation } from './ingestStation';

// Collects every station in turn. A failed station does not stop the others.
// Returns the stations that failed.
export async function ingestAll(stations: string[]): Promise<string[]> {
  const failed: string[] = [];
  for (const station of stations) {
    try {
      if (!(await ingestStation(station))) failed.push(station);
    } catch (error) {
      console.error(`Unexpected error for station ${station}:`, error);
      failed.push(station);
    }
  }
  return failed;
}
