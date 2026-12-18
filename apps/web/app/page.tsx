'use client';
import { useState, useEffect, useRef } from 'react';
import { fetchLatest, fetchRange, fetchSpecies } from '@/src/lib/api';
import type {
  LatestObservation,
  ObservationRange,
  StationSpecies,
} from '@/src/lib/types';
import LatestCard from '@/src/components/LatestCard';
import SpeciesCard from '@/src/components/SpeciesCard';
import RangeCard from '@/src/components/RangeCard';
import { AtlasMap } from '@/src/components/map';
import { RiverScene } from '@/src/components/river';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export default function Home() {
  const [latest, setLatest] = useState<LatestObservation | null>(null);
  const [range, setRange] = useState<ObservationRange | null>(null);
  const [species, setSpecies] = useState<StationSpecies | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [stationNumber, setStationNumber] = useState<string>('08HA011');
  const [focus, setFocus] = useState('overview');
  const [light, setLight] = useState<'day' | 'dawn' | 'night'>('day');
  const [progress, setProgress] = useState(0.5);
  const riverSection = useRef<HTMLElement>(null);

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
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: riverSection.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => setProgress(0.5 + 0.5 * self.progress),
    });
    return () => trigger.kill();
  }, []);
  return (
    <>
      <section style={{ height: '100dvh', position: 'relative' }}>
        <AtlasMap
          light={light}
          focus={focus}
          reducedMotion={false}
          onSelectRiver={setFocus}
        />
      </section>
      <section
        ref={riverSection}
        style={{ height: '300vh', position: 'relative' }}
      >
        <div style={{ position: 'sticky', top: 0, height: '100dvh' }}>
          <RiverScene
            progress={progress}
            light={light}
            selectedSpecies={null}
            reducedMotion={false}
          />
        </div>
      </section>
      {error && <div>{error}</div>}
      {loading && <div>Loading</div>}

      {!loading && <LatestCard latest={latest} />}

      {!loading && <RangeCard range={range} />}

      {!loading && species ? (
        species.species.length === 0 ? (
          <p>No salmon species recorded in DFO NuSEDS for this river.</p>
        ) : (
          <div>
            {species.species.map((salmon) => (
              <SpeciesCard key={salmon.species} salmon={salmon} />
            ))}
          </div>
        )
      ) : null}
    </>
  );
}
