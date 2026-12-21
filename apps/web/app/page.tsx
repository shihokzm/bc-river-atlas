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
import { RiverScene, type Species } from '@/src/components/river';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import LightSwitch, {
  lightForNow,
  type Light,
  type LightMode,
} from '@/src/components/LightSwitch';

// The production build removes license comments from the JavaScript, so the
// notice from the GSAP package is kept here as text. The GSAP license forbids
// removing it.
const GSAP_NOTICE =
  'GSAP 3.15.1 https://gsap.com @license Copyright 2008-2026, GreenSock. All rights reserved. Subject to the terms at https://gsap.com/standard-license';

// RiverScene can draw only these fish models. Species per river come from /species.
const FISH_MODELS: Species[] = ['Chinook', 'Chum', 'Coho', 'Pink', 'Sockeye'];

function toFishModel(name: string): Species | null {
  return FISH_MODELS.find((s) => s === name) ?? null;
}

export default function Home() {
  const [latest, setLatest] = useState<LatestObservation | null>(null);
  const [range, setRange] = useState<ObservationRange | null>(null);
  const [species, setSpecies] = useState<StationSpecies | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [stationNumber, setStationNumber] = useState<string>('08HA011');
  const [focus, setFocus] = useState('overview');
  const [progress, setProgress] = useState(0.5);
  const riverSection = useRef<HTMLElement>(null);
  const [scroll, setScroll] = useState(0);
  const [selectedSpecies, setSelectedSpecies] = useState<Species | null>(null);
  const [lightMode, setLightMode] = useState<LightMode>('auto');
  const [autoLight, setAutoLight] = useState<Light>('day');
  const [entered, setEntered] = useState(false);
  function selectRiver(id: string) {
    setFocus(id);
    // Let the camera fly in before switching to the river view.
    setTimeout(() => setEntered(true), 1400);
  }

  function backToMap() {
    setEntered(false);
    setFocus('overview');
    setProgress(0.6);
    window.scrollTo({ top: 0 });
  }
  useEffect(() => {
    setAutoLight(lightForNow());
    const id = setInterval(() => setAutoLight(lightForNow()), 60_000);
    return () => clearInterval(id);
  }, []);

  const light = lightMode === 'auto' ? autoLight : lightMode;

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
    if (!entered || !riverSection.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: riverSection.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        setScroll(p);
        setProgress(p < 0.3 ? 0.6 : 0.6 + ((p - 0.3) / 0.7) * 0.4);
      },
    });
    return () => trigger.kill();
  }, [entered]);
  return (
    <>
      <meta name="gsap-license" content={GSAP_NOTICE} />
      <LightSwitch mode={lightMode} onChange={setLightMode} />
      <section
        ref={riverSection}
        className={`relative ${entered ? 'h-[400vh]' : 'h-dvh'}`}
      >
        <div className="sticky top-0 h-dvh">
          <div className="absolute inset-0">
            <RiverScene
              progress={progress}
              light={light}
              selectedSpecies={selectedSpecies}
              reducedMotion={false}
            />
          </div>

          <div
            className={`absolute inset-0 z-[5] transition-opacity duration-700 ${
              entered ? 'pointer-events-none opacity-0' : 'opacity-100'
            }`}
          >
            <AtlasMap
              light={light}
              focus={focus}
              reducedMotion={false}
              onSelectRiver={selectRiver}
            />
          </div>

          {entered && (
            <button
              type="button"
              onClick={backToMap}
              className="absolute left-4 top-4 z-20 flex min-h-11 items-center gap-2 rounded-full bg-[#fffbea]/95 px-4 font-serif text-[15px] text-[#23483f] shadow-[0_2px_10px_#27473b30] ring-1 ring-[#23483f]/10 backdrop-blur hover:bg-white sm:left-6 sm:top-6"
            >
              ← Back to map
            </button>
          )}

          {entered && scroll < 0.3 && (
            <div className="absolute left-4 top-20 z-10 w-[min(520px,calc(100%-2rem))] rounded-2xl bg-[#fbfaef]/95 p-5 text-[#254d41] shadow-lg backdrop-blur sm:left-6 sm:top-24">
              <RangeCard range={range} />
            </div>
          )}

          {entered && progress > 0.9 && (
            <div className="absolute left-4 top-20 z-10 flex w-[min(420px,calc(100%-2rem))] flex-col gap-3 rounded-2xl bg-[#fbfaef]/95 p-5 text-[#254d41] shadow-lg backdrop-blur sm:left-6 sm:top-24">
              {!loading && <LatestCard latest={latest} />}
              {!loading && species ? (
                species.species.length === 0 ? (
                  <p>
                    No salmon species recorded in DFO NuSEDS for this river.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {species.species.map((salmon) => (
                      <SpeciesCard
                        key={salmon.species}
                        salmon={salmon}
                        selected={selectedSpecies === salmon.species}
                        onSelect={() =>
                          setSelectedSpecies(
                            selectedSpecies === salmon.species
                              ? null
                              : toFishModel(salmon.species),
                          )
                        }
                      />
                    ))}
                    <p className="text-xs text-[#254d41]/70">
                      Salmon counts: Fisheries and Oceans Canada.
                    </p>
                  </div>
                )
              ) : null}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
