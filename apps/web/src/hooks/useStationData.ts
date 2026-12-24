import { useState, useEffect } from 'react';
import type {
  LatestObservation,
  ObservationRange,
  StationSpecies,
} from '@/src/lib/types';
import { fetchLatest, fetchRange, fetchSpecies } from '@/src/lib/api';

export function useStationData(stationNumber: string) {
  const [latest, setLatest] = useState<LatestObservation | null>(null);
  const [range, setRange] = useState<ObservationRange | null>(null);
  const [species, setSpecies] = useState<StationSpecies | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      setLoading(true);
      setError(null);
      const [latestResult, rangeResult, speciesResult] =
        await Promise.allSettled([
          fetchLatest(stationNumber),
          fetchRange(stationNumber),
          fetchSpecies(stationNumber),
        ]);
      if (cancelled) {
        return;
      }

      if (latestResult.status === 'fulfilled') {
        setLatest(latestResult.value);
      } else {
        setLatest(null);
        setError('Failed to fetch latest data');
        console.error(latestResult.reason);
      }
      if (rangeResult.status === 'fulfilled') {
        setRange(rangeResult.value);
      } else {
        setRange(null);
        setError('Failed to fetch range data');
        console.error(rangeResult.reason);
      }
      if (speciesResult.status === 'fulfilled') {
        setSpecies(speciesResult.value);
      } else {
        setSpecies(null);
        setError('Failed to fetch species data');
        console.error(speciesResult.reason);
      }
      setLoading(false);
    }
    fetchData();
    return () => {
      cancelled = true;
    };
  }, [attempt, stationNumber]);

  function retry() {
    setAttempt((prev) => prev + 1);
  }

  return { latest, range, species, error, loading, retry };
}
