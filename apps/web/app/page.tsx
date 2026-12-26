'use client';
import { useState, useRef } from 'react';
import ChartPanel, { type Period } from '@/src/components/charts/ChartPanel';
import type { Metric } from '@/src/components/charts/ChartShell';
import { filterByPeriod } from '@/src/lib/filterByPeriod';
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
import SpeciesPanel from '@/src/components/cards/SpeciesPanel';
import InfoBar from '@/src/components/cards/InfoBar';
import StatusCard from '@/src/components/cards/StatusCard';
import Dialog from '@/src/components/ui/Dialog';
import GuideAccordion, {
  type GuideTopic,
} from '@/src/components/dialogs/GuideAccordion';
import SourcesPanel from '@/src/components/dialogs/SourcesPanel';
import MapHero from '@/src/components/map-ui/MapHero';
import SceneControls from '@/src/components/map-ui/SceneControls';
import KidsPanel, { type KidsPeriod } from '@/src/components/charts/KidsPanel';
import ChartStatus from '@/src/components/charts/ChartStatus';
import { useNow } from '@/src/hooks/useNow';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { firstSpecies, toFishModel } from '@/src/lib/firstSpecies';
import { olderText } from '@/src/lib/olderText';
import { findEarlier, minutesBetween } from '@/src/lib/findEarlier';

// The production build removes license comments from the JavaScript, so the
// notice from the GSAP package is kept here as text. The GSAP license forbids
// removing it.
const GSAP_NOTICE =
  'GSAP 3.15.1 https://gsap.com @license Copyright 2008-2026, GreenSock. All rights reserved. Subject to the terms at https://gsap.com/standard-license';

function MapPage() {
  const settings = useSettings();
  const [stationNumber, setStationNumber] = useState<string>('08HA011');
  const [focus, setFocus] = useState('overview');
  const riverSection = useRef<HTMLElement>(null);
  const enterTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [entered, setEntered] = useState(false);
  const [trendsOpen, setTrendsOpen] = useState(false);
  // Undefined until the visitor chooses. Null when they turn the fish off.
  const [chosenSpecies, setChosenSpecies] = useState<
    Species | null | undefined
  >(undefined);
  const [salmonOpen, setSalmonOpen] = useState(true);
  const [metric, setMetric] = useState<Metric>('level');
  const [period, setPeriod] = useState<Period>('30d');

  const river = RIVERS.find((r) => r.id === focus);
  const { latest, range, species, error, loading, retry } =
    useStationData(stationNumber);
  const selectedSpecies =
    chosenSpecies === undefined
      ? firstSpecies(species?.species ?? [])
      : chosenSpecies;
  const reducedMotion = useReducedMotion();
  const currentTime = useNow();
  const [kidsPeriod, setKidsPeriod] = useState<KidsPeriod>('1d');
  const now = latest?.[metric] ?? null;
  const earlierPoint = findEarlier(range?.points ?? [], kidsPeriod);
  const earlier = earlierPoint?.[metric] ?? null;
  const minutesAgo =
    latest && earlierPoint
      ? minutesBetween(earlierPoint.observedAt, latest.observedAt)
      : 0;
  const { scroll, progress, reset } = useRiverScroll(riverSection, entered);

  function selectRiver(id: string) {
    const selected = RIVERS.find((r) => r.id === id);
    if (!selected) return;
    setFocus(id);
    if (selected.stationNumber !== stationNumber) {
      setStationNumber(selected.stationNumber);
      setChosenSpecies(undefined);
    }
    // Let the camera fly in before switching to the river view. Choosing
    // another river on the way starts the wait again.
    clearTimeout(enterTimer.current);
    enterTimer.current = setTimeout(() => setEntered(true), 1400);
  }

  function backToMap() {
    setEntered(false);
    setFocus('overview');
    reset();
    window.scrollTo({ top: 0 });
  }
  function backToSurface() {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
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
              reducedMotion={reducedMotion}
              landmarkNames={river?.landmarks ?? {}}
            />
          </div>

          <div
            className={`absolute inset-0 z-[5] transition-opacity duration-700 motion-reduce:transition-none ${
              entered ? 'pointer-events-none opacity-0' : 'opacity-100'
            }`}
          >
            <AtlasMap
              light={settings.theme}
              focus={focus}
              reducedMotion={reducedMotion}
              onSelectRiver={selectRiver}
            />
          </div>

          {focus === 'overview' && !entered && (
            <div className="pointer-events-none absolute inset-0 z-[6]">
              <MapHero title="Explore" highlight="BC’s rivers">
                Follow a river to the sea. Compare 30 days of water levels and
                flow, and explore past salmon records.
              </MapHero>
            </div>
          )}
          {entered && river && (
            <div className="absolute left-3 top-4 z-20 max-w-[calc(100%-215px)] sm:left-4 sm:max-w-none">
              <RiverBar riverName={river.name} onBack={backToMap} />
            </div>
          )}
          {entered && scroll < 0.3 && (
            <div className="absolute bottom-[118px] left-4 z-10 flex max-w-[calc(100%-2rem)] flex-col gap-3 max-sm:[&>:not(:last-child)]:hidden sm:bottom-auto sm:top-24">
              {loading ? (
                <StatusCard status="loading" onRetry={retry} />
              ) : latest ? (
                <InfoBar
                  latest={latest}
                  olderText={
                    currentTime === null
                      ? undefined
                      : olderText(latest.observedAt, currentTime)
                  }
                  onTrendsClick={() => setTrendsOpen((current) => !current)}
                />
              ) : error ? (
                <StatusCard status="error" onRetry={retry} />
              ) : (
                <StatusCard status="empty" onRetry={retry} />
              )}
              {trendsOpen && latest && !range && !loading && (
                <ChartStatus
                  metric={metric}
                  onMetricChange={setMetric}
                  onRetry={retry}
                  onClose={() => setTrendsOpen(false)}
                  place={river?.name ?? ''}
                  stationNumber={stationNumber}
                />
              )}
              {trendsOpen && range && settings.mode === 'standard' && (
                <ChartPanel
                  metric={metric}
                  onMetricChange={setMetric}
                  period={period}
                  onPeriodChange={setPeriod}
                  points={filterByPeriod(range.points, period)}
                  value={latest?.[metric] ?? null}
                  onClose={() => setTrendsOpen(false)}
                  place={river?.name ?? ''}
                  stationNumber={stationNumber}
                />
              )}
              {trendsOpen && range && settings.mode === 'kids' && (
                <KidsPanel
                  metric={metric}
                  onMetricChange={setMetric}
                  period={kidsPeriod}
                  onPeriodChange={setKidsPeriod}
                  earlier={earlier}
                  minutesAgo={minutesAgo}
                  now={now}
                  onClose={() => setTrendsOpen(false)}
                  place={river?.name ?? ''}
                  stationNumber={stationNumber}
                />
              )}
            </div>
          )}

          {entered && progress > 0.9 && (
            <div className="absolute inset-x-5 bottom-10 z-10 sm:right-auto sm:bottom-8 sm:left-[34px]">
              <SpeciesPanel
                species={species?.species ?? null}
                loading={loading}
                onRetry={retry}
                selected={selectedSpecies}
                onSelect={(name) =>
                  setChosenSpecies(
                    name === selectedSpecies ? null : toFishModel(name),
                  )
                }
                open={salmonOpen}
                onOpenChange={setSalmonOpen}
              />
            </div>
          )}
          {entered && scroll < 0.3 && !trendsOpen && (
            <div className="pointer-events-none absolute inset-x-0 bottom-9 z-10 sm:bottom-7">
              <SceneControls
                underwater={false}
                onBackToSurface={backToSurface}
              />
            </div>
          )}
          {entered && progress > 0.9 && (
            <div className="absolute bottom-[242px] left-1/2 z-10 -translate-x-1/2 lg:bottom-8">
              <SceneControls underwater onBackToSurface={backToSurface} />
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function HomeContext() {
  const settings = useSettings();
  const [dialog, setDialog] = useState<'guide' | 'sources' | null>(null);
  const [topic, setTopic] = useState<GuideTopic | null>(null);
  return (
    <>
      <div className="fixed right-3 top-4 z-20 sm:right-[54px] sm:top-[35px]">
        <TopControls
          mode={settings.mode}
          onModeChange={settings.setMode}
          theme={settings.theme}
          onThemeChange={settings.setTheme}
          aboutOpen={dialog !== null}
          onAboutClick={() => setDialog('guide')}
        />
      </div>
      <MapPage />
      {dialog && (
        <Dialog onClose={() => setDialog(null)}>
          {dialog === 'guide' ? (
            <GuideAccordion
              open={topic}
              onOpenChange={setTopic}
              onSourcesClick={() => setDialog('sources')}
              onClose={() => setDialog(null)}
            />
          ) : (
            <SourcesPanel onClose={() => setDialog(null)} />
          )}
        </Dialog>
      )}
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
