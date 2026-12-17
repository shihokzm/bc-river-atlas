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
  const [loading, setLoading] = useState<boolean>(true);
  const [stationNumber, setStationNumber] = useState<string>('08HA011');

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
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
    fetchData();
  }, [stationNumber]);

  return (
    <>
      {error && <div>{error}</div>}
      {loading && <div>Loading</div>}

      {latest ? (
        <div>
          <p>{latest.level ?? '-'}</p>
          <p>{latest.discharge ?? '-'}</p>
          <p>{latest.observedAt ? latest.observedAt : 'No observation'}</p>
        </div>
      ) : (
        <p>No observation</p>
      )}

      {range ? (
        <div>
          <p>{range.from ? range.from : '-'}</p>
          <p>{range.to ? range.to : '-'}</p>
          <p>{range.resolution ? range.resolution : '-'}</p>
        </div>
      ) : null}

      {species ? (
        <div>
          {species.species.map((salmon) => (
            <div key={salmon.species}>
              <p>{salmon.species ? salmon.species : null}</p>
              <p>{salmon.latestCountedYear ?? '-'}</p>
              <p>{salmon.sourceTitle ? salmon.sourceTitle : null}</p>
              <p>{salmon.sourceUrl ? salmon.sourceUrl : null}</p>
              <p>{salmon.note ? salmon.note : null}</p>
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
}
