'use client';
import { useState, useEffect } from 'react';
import { fetchLatest, fetchRange, fetchSpecies } from '@/src/lib/api';
import type {
  LatestObservation,
  ObservationRange,
  StationSpecies,
} from '@/src/lib/types';

export default function Home() {
  const [latest, setLatest] = useState<LatestObservation | null>(null);
  const [range, setRange] = useState<ObservationRange | null>(null);
  const [species, setSpecies] = useState<StationSpecies | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean | null>(true);
  const [stationNumber, setStationNumber] = useState<string>('08HA011');

  async function fetchData() {
    setLoading(true);
    try {
      const latestData = await fetchLatest(stationNumber);
      if (latestData) {
        setLatest(latestData);
      }
      const rangeData = await fetchRange(stationNumber);
      if (rangeData) {
        setRange(rangeData);
      }
      const speciesData = await fetchSpecies(stationNumber);
      if (speciesData) {
        setSpecies(speciesData);
      }
    } catch (e) {
      setError('Failed to fetch data');
      console.error(e);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    fetchData();
  }, [stationNumber]);

  return <main>{latest ? JSON.stringify(latest) : null}</main>;
}
