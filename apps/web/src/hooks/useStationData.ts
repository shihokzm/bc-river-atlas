import { useState, useEffect } from 'react';
import type {
  LatestObservation,
  ObservationRange,
  StationSpecies,
} from '@/src/lib/types';
import { fetchLatest, fetchRange, fetchSpecies } from '@/src/lib/api';

type StationData = {
  /** The station that this data belongs to. */
  stationNumber: string;
  latest: LatestObservation | null;
  range: ObservationRange | null;
  species: StationSpecies | null;
  error: string | null;
};

export function useStationData(stationNumber: string) {
  const [data, setData] = useState<StationData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    // Stops the requests when the station changes, so an old answer never
    // replaces the new river's data.
    const controller = new AbortController();
    const { signal } = controller;
    async function fetchData() {
      setLoading(true);
      const [latest, range, species] = await Promise.allSettled([
        fetchLatest(stationNumber, signal),
        fetchRange(stationNumber, signal),
        fetchSpecies(stationNumber, signal),
      ]);
      if (signal.aborted) {
        return;
      }

      let error: string | null = null;
      if (latest.status === 'rejected') {
        error = 'Failed to fetch latest data';
        console.error(latest.reason);
      }
      if (range.status === 'rejected') {
        error = 'Failed to fetch range data';
        console.error(range.reason);
      }
      if (species.status === 'rejected') {
        error = 'Failed to fetch species data';
        console.error(species.reason);
      }
      setData({
        stationNumber,
        latest: latest.status === 'fulfilled' ? latest.value : null,
        range: range.status === 'fulfilled' ? range.value : null,
        species: species.status === 'fulfilled' ? species.value : null,
        error,
      });
      setLoading(false);
    }
    fetchData();
    return () => controller.abort();
  }, [attempt, stationNumber]);

  function retry() {
    setAttempt((prev) => prev + 1);
  }

  // Until the new station answers, show loading and not the previous river.
  const current = data?.stationNumber === stationNumber ? data : null;
  return {
    latest: current?.latest ?? null,
    range: current?.range ?? null,
    species: current?.species ?? null,
    error: loading ? null : (current?.error ?? null),
    loading: loading || current === null,
    retry,
  };
}
