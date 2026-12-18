import type {
  LatestObservation,
  ObservationRange,
  StationSpecies,
} from './types';

const url = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!url) {
  throw new Error('failed to find API URL');
}

export async function fetchLatest(
  stationNumber: string,
): Promise<LatestObservation | null> {
  const response = await fetch(`${url}/stations/${stationNumber}/latest`);

  if (response.status === 404) {
    return null;
  } else if (response.ok === false) {
    throw new Error('Failed to fetch latest data:' + response.status);
  } else {
    return await response.json();
  }
}

export async function fetchRange(
  stationNumber: string,
): Promise<ObservationRange> {
  const response = await fetch(`${url}/stations/${stationNumber}/range`);
  if (!response.ok) {
    throw new Error('Failed to fetch range data:' + response.status);
  } else {
    return await response.json();
  }
}

export async function fetchSpecies(
  stationNumber: string,
): Promise<StationSpecies> {
  const response = await fetch(`${url}/stations/${stationNumber}/species`);
  if (!response.ok) {
    throw new Error('Failed to fetch species data:' + response.status);
  } else {
    return await response.json();
  }
}
