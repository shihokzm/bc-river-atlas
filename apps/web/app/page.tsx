'use client';
import { useState, useRef } from 'react';
import LatestCard from '@/src/components/LatestCard';
import SpeciesCard from '@/src/components/SpeciesCard';
import RangeCard from '@/src/components/RangeCard';
import { AtlasMap } from '@/src/components/map';
import { RiverScene, type Species } from '@/src/components/river';
import {
  DisplaySettingsProvider,
  useSettings,
} from '@/src/lib/SettingsContext';
import TopControls from '@/src/components/map-ui/TopControls';
import { RIVERS } from '@/src/components/map';
import RiverBar from '@/src/components/map-ui/RiverBar';
import { useStationData } from '@/src/hooks/useStationData';
import { useRiverScroll } from '@/src/hooks/useRiverScroll';
import InfoBar from '@/src/components/cards/InfoBar';
import StatusCard from '@/src/components/cards/StatusCard';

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

function MapPage() {
  const settings = useSettings();
  const [stationNumber, setStationNumber] = useState<string>('08HA011');
  const [focus, setFocus] = useState('overview');
  const riverSection = useRef<HTMLElement>(null);
  const [entered, setEntered] = useState(false);
  const [trendsOpen, setTrendsOpen] = useState(false);
  const [selectedSpecies, setSelectedSpecies] = useState<Species | null>(null);

  const river = RIVERS.find((r) => r.id === focus);
  const { latest, range, species, error, loading, retry } =
    useStationData(stationNumber);
  const { scroll, progress, reset } = useRiverScroll(riverSection, entered);

  function selectRiver(id: string) {
    setFocus(id);
    // Let the camera fly in before switching to the river view.
    setTimeout(() => setEntered(true), 1400);
  }

  function backToMap() {
    setEntered(false);
    setFocus('overview');
    reset();
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <meta name="gsap-license" content={GSAP_NOTICE} />
      <section
        ref={riverSection}
        className={`relative ${entered ? 'h-[400vh]' : 'h-dvh'}`}
      >
        <div className="sticky top-0 h-dvh">
          <div className="absolute inset-0">
            <RiverScene
              progress={progress}
              light={settings.theme}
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
              light={settings.theme}
              focus={focus}
              reducedMotion={false}
              onSelectRiver={selectRiver}
            />
          </div>
          {entered && river && (
            <div className="absolute left-4 top-4 z-20 max-w-[calc(100%-138px)]">
              <RiverBar riverName={river.name} onBack={backToMap} />
            </div>
          )}
          {entered && scroll < 0.3 && (
            <div className="absolute left-4 top-32 z-10 flex max-w-[calc(100%-2rem)] flex-col gap-3 sm:top-24">
              {loading ? (
                <StatusCard status="loading" onRetry={retry} />
              ) : latest ? (
                <InfoBar
                  latest={latest}
                  onTrendsClick={() => setTrendsOpen((current) => !current)}
                />
              ) : error ? (
                <StatusCard status="error" onRetry={retry} />
              ) : (
                <StatusCard status="empty" onRetry={retry} />
              )}
              {trendsOpen && range && (
                <div className="w-[520px] max-w-full rounded-panel bg-[#fbfaef]/95 p-5 text-[#254d41] shadow-panel">
                  <RangeCard range={range} />
                </div>
              )}
            </div>
          )}

          {entered && progress > 0.9 && (
            <div className="absolute left-4 top-32 z-10 flex w-[min(420px,calc(100%-2rem))] flex-col gap-3 rounded-2xl bg-[#fbfaef]/95 p-5 text-[#254d41] shadow-lg backdrop-blur sm:left-6 sm:top-24">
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

function HomeContext() {
  const settings = useSettings();
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);
  return (
    <>
      <div className="fixed right-4 top-4 z-20">
        <TopControls
          mode={settings.mode}
          onModeChange={settings.setMode}
          theme={settings.theme}
          onThemeChange={settings.setTheme}
          aboutOpen={aboutOpen}
          onAboutClick={() => setAboutOpen((prev) => !prev)}
        />
      </div>
      <MapPage />
    </>
  );
}

export default function Home() {
  return (
    <DisplaySettingsProvider>
      <HomeContext />
    </DisplaySettingsProvider>
  );
}
