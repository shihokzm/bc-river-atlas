'use client';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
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
import RiverPreview from '@/src/components/map-ui/RiverPreview';
import SceneControls from '@/src/components/map-ui/SceneControls';
import KidsPanel, { type KidsPeriod } from '@/src/components/charts/KidsPanel';
import ChartStatus from '@/src/components/charts/ChartStatus';
import { useScreenFocus } from '@/src/hooks/useScreenFocus';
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
  // The page before this one in the history is our map.
  const cameFromMap = useRef(false);
  const [entered, setEntered] = useState(false);
  // Why the map cannot be shown. The rivers are then a list.
  const [mapProblem, setMapProblem] = useState<string | null>(null);
  const [trendsOpen, setTrendsOpen] = useState(false);
  // Undefined until the visitor chooses. Null when they turn the fish off.
  const [chosenSpecies, setChosenSpecies] = useState<
    Species | null | undefined
  >(undefined);
  // The salmon met so far, in every river. They stay until the page is closed.
  const [metSpecies, setMetSpecies] = useState<string[]>([]);
  const [salmonOpen, setSalmonOpen] = useState(true);
  const [metric, setMetric] = useState<Metric>('level');
  const [period, setPeriod] = useState<Period>('30d');

  // The river name under the pointer, on the map.
  const [previewId, setPreviewId] = useState<string | null>(null);
  const previewTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const river = RIVERS.find((r) => r.id === focus);
  const previewed = RIVERS.find((r) => r.id === previewId);
  const { latest, range, species, error, loading, retry } =
    useStationData(stationNumber);
  const selectedSpecies =
    chosenSpecies === undefined
      ? firstSpecies(species?.species ?? [])
      : chosenSpecies;
  // The salmon on screen counts too, also the one that was there at the start.
  const met = selectedSpecies ? [...metSpecies, selectedSpecies] : metSpecies;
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
  const atSurface = entered && scroll < 0.3;
  const underwater = entered && progress > 0.9;
  const chartShown =
    atSurface &&
    trendsOpen &&
    (range !== null || (latest !== null && !loading));
  // Between the surface and the salmon, after one of the two buttons.
  const travellingRef = useRef(false);
  const screenRef = useRef<HTMLDivElement>(null);
  useScreenFocus(screenRef, travellingRef, {
    riverId: entered ? (river?.id ?? null) : null,
    atSurface,
    underwater,
    chartShown,
    salmonOpen,
    loading,
  });

  function loadStation(next: string) {
    if (next === stationNumber) return;
    setTrendsOpen(false);
    setStationNumber(next);
    setChosenSpecies(undefined);
  }

  function previewRiver(id: string | null) {
    // The map is already fading into the river.
    if (focus !== 'overview') return;
    clearTimeout(previewTimer.current);
    if (id === null) {
      // The wait bridges the space between a pin and its name.
      previewTimer.current = setTimeout(() => setPreviewId(null), 150);
      return;
    }
    setPreviewId(id);
    const next = RIVERS.find((r) => r.id === id)?.stationNumber;
    // No request for a name that the pointer only passes over.
    if (next) previewTimer.current = setTimeout(() => loadStation(next), 150);
  }

  function selectRiver(id: string) {
    const selected = RIVERS.find((r) => r.id === id);
    if (!selected) return;
    clearTimeout(previewTimer.current);
    loadStation(selected.stationNumber);
    // Show the press before the map fades into the river. Choosing another
    // river on the way starts the wait again.
    clearTimeout(enterTimer.current);
    enterTimer.current = setTimeout(() => {
      setEntered(true);
      // The address names the river, so the browser's back button leads to the
      // map, and a reload or a shared link opens the same river.
      window.history.pushState(null, '', `#${id}`);
      cameFromMap.current = true;
    }, 240);
    setFocus(id);
  }

  function showMap() {
    setEntered(false);
    setTrendsOpen(false);
    setFocus('overview');
    setPreviewId(null);
    reset();
    window.scrollTo({ top: 0 });
  }

  // The address changed: the back or forward button, or the first load.
  const followAddress = useEffectEvent(() => {
    const id = window.location.hash.slice(1);
    const linked = RIVERS.find((r) => r.id === id);
    clearTimeout(enterTimer.current);
    if (linked) {
      loadStation(linked.stationNumber);
      setFocus(linked.id);
      setEntered(true);
    } else {
      cameFromMap.current = false;
      showMap();
    }
  });
  useEffect(() => {
    const follow = () => followAddress();
    const first = window.location.hash ? setTimeout(follow) : undefined;
    window.addEventListener('popstate', follow);
    return () => {
      clearTimeout(first);
      window.removeEventListener('popstate', follow);
    };
  }, []);

  function selectSalmon(name: string) {
    setMetSpecies([...new Set([...met, name])]);
    setChosenSpecies(name === selectedSpecies ? null : toFishModel(name));
  }

  function backToMap() {
    if (cameFromMap.current) {
      cameFromMap.current = false;
      window.history.back();
    } else {
      // Opened from a link: there is no map to go back to in the history.
      window.history.replaceState(null, '', window.location.pathname);
    }
    showMap();
  }

  function scrollPage(top: number) {
    window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
  }
  function dive() {
    travellingRef.current = true;
    scrollPage(document.documentElement.scrollHeight);
  }
  function backToSurface() {
    travellingRef.current = true;
    scrollPage(0);
  }

  return (
    <>
      <meta name="gsap-license" content={GSAP_NOTICE} />
      <section
        ref={riverSection}
        className={`relative ${entered ? 'h-[400vh]' : 'h-dvh'}`}
      >
        <div ref={screenRef} className="sticky top-0 h-dvh">
          <div inert={!entered} className="absolute inset-0">
            <RiverScene
              progress={progress}
              light={settings.theme}
              selectedSpecies={selectedSpecies}
              reducedMotion={reducedMotion}
              landmarkNames={river?.landmarks ?? {}}
            />
          </div>

          <div
            inert={entered}
            data-map-problem={mapProblem ? '' : undefined}
            className={`absolute inset-0 z-[5] transition-opacity duration-400 motion-reduce:transition-none ${
              entered ? 'pointer-events-none opacity-0' : 'opacity-100'
            }`}
          >
            <AtlasMap
              light={settings.theme}
              activeRiver={river?.id ?? previewId}
              onSelectRiver={selectRiver}
              onPreviewRiver={previewRiver}
              onProblem={setMapProblem}
            />
            <div className="pointer-events-none absolute inset-0">
              <MapHero
                title="Explore"
                highlight="BC’s rivers"
                onStart={() => selectRiver('cowichan')}
                rivers={RIVERS}
                activeRiver={river?.id ?? null}
                onSelectRiver={selectRiver}
                problem={mapProblem}
                preview={
                  previewed && (
                    <RiverPreview
                      key={previewed.id}
                      riverName={previewed.name}
                      loading={
                        loading || previewed.stationNumber !== stationNumber
                      }
                      latest={
                        previewed.stationNumber === stationNumber
                          ? latest
                          : null
                      }
                      points={range?.points ?? []}
                    />
                  )
                }
              >
                Follow a river in 3D, compare 30 days of water levels and flow
                rates, and explore past salmon records.
              </MapHero>
            </div>
          </div>

          {entered && river && (
            <div className="absolute left-3 top-4 z-20 max-w-[calc(100%-219px)] max-[374px]:max-w-[calc(100%-213px)] sm:left-4 sm:max-w-none">
              <RiverBar riverName={river.name} onBack={backToMap} />
            </div>
          )}
          {atSurface && (
            <div className="absolute bottom-[118px] left-4 z-10 flex max-w-[calc(100%-2rem)] flex-col gap-3 max-sm:[&>:not(:last-child)]:hidden short:[&>:not(:last-child)]:hidden sm:bottom-auto sm:top-24 short:bottom-auto short:top-20 short:max-sm:top-15">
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
                  trendsOpen={trendsOpen}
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

          {atSurface && !trendsOpen && (
            <div className="pointer-events-none absolute inset-x-0 bottom-9 z-10 flex justify-center sm:bottom-7 short:bottom-10 short:max-sm:bottom-9 short:left-[380px] short:max-sm:left-[346px] short:max-[30rem]:bottom-6 short:max-[30rem]:left-0">
              <SceneControls
                underwater={false}
                onDive={dive}
                onBackToSurface={backToSurface}
              />
            </div>
          )}
          {/* The panel and the button share one layout, so the button follows the
              real size of the panel: above it, beside it on a wide screen or a
              phone on its side, and below it on a very small one. */}
          {underwater && (
            <div className="pointer-events-none absolute inset-x-5 top-15 bottom-10 z-10 flex flex-col-reverse gap-5 *:pointer-events-auto sm:inset-x-[34px] sm:top-24 sm:bottom-8 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-end short:top-17 short:right-5 short:flex short:flex-row short:items-end short:justify-between short:max-sm:top-15 short:max-sm:bottom-9 short:max-[35rem]:bottom-7 short:max-[35rem]:flex-col short:max-[35rem]:items-stretch short:max-[35rem]:justify-end short:max-[35rem]:gap-3">
              <div
                data-salmon
                className="flex max-h-full min-h-0 min-w-0 flex-col items-start"
              >
                <SpeciesPanel
                  mode={settings.mode}
                  met={met}
                  species={species?.species ?? null}
                  loading={loading}
                  onRetry={retry}
                  selected={selectedSpecies}
                  onSelect={selectSalmon}
                  open={salmonOpen}
                  onOpenChange={setSalmonOpen}
                />
              </div>
              <div className="shrink-0 self-center short:mb-6 short:self-end short:max-[35rem]:mb-0 short:max-[35rem]:self-center lg:self-end">
                <SceneControls
                  underwater
                  onDive={dive}
                  onBackToSurface={backToSurface}
                />
              </div>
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
      <header className="fixed right-3 top-4 z-20 sm:right-[54px] sm:top-[35px] short:top-3 short:right-4">
        <TopControls
          mode={settings.mode}
          onModeChange={settings.setMode}
          theme={settings.theme}
          onThemeChange={settings.setTheme}
          aboutOpen={dialog !== null}
          onAboutClick={() => setDialog('guide')}
        />
      </header>
      <main>
        <MapPage />
      </main>
      {dialog && (
        <Dialog
          label={dialog === 'guide' ? 'River guide' : 'Sources and licences'}
          onClose={() => setDialog(null)}
        >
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
