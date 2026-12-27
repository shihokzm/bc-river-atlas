'use client';

import { useEffect, useState } from 'react';
import InfoBar from '@/src/components/cards/InfoBar';
import SpeciesPanel from '@/src/components/cards/SpeciesPanel';
import StatusCard from '@/src/components/cards/StatusCard';
import ChartPanel from '@/src/components/charts/ChartPanel';
import type { Metric } from '@/src/components/charts/ChartShell';
import KidsPanel from '@/src/components/charts/KidsPanel';
import GuideAccordion, {
  type GuideTopic,
} from '@/src/components/dialogs/GuideAccordion';
import SourcesPanel from '@/src/components/dialogs/SourcesPanel';
import { Icon } from '@/src/components/icons';
import MapHero from '@/src/components/map-ui/MapHero';
import RiverBar from '@/src/components/map-ui/RiverBar';
import RiverLabel from '@/src/components/map-ui/RiverLabel';
import SceneControls from '@/src/components/map-ui/SceneControls';
import TopControls from '@/src/components/map-ui/TopControls';
import Button from '@/src/components/ui/Button';
import SegmentedControl from '@/src/components/ui/SegmentedControl';

type Props = { theme: 'day' | 'night'; mode: 'standard' | 'kids' };

const PERIODS = [
  { value: '24h', label: '24h' },
  { value: '7d', label: '7d' },
  { value: '30d', label: '30d' },
] as const;
const KIDS_PERIODS = [
  { value: '1h', label: '1 hour' },
  { value: '1d', label: '1 day' },
] as const;
const METRICS = [
  { value: 'level', label: 'Water level' },
  { value: 'flow', label: 'Flow rate' },
] as const;

const LATEST = {
  stationNumber: '08HA011',
  observedAt: '2026-12-22T18:00:00Z',
  level: 1.24,
  discharge: 48.6,
  levelSymbol: null,
  dischargeSymbol: null,
};

const SPECIES = ['Chinook', 'Chum', 'Coho', 'Pink', 'Sockeye'].map((name) => ({
  species: name,
  sourceTitle: 'NuSEDS',
  sourceUrl:
    'https://open.canada.ca/data/en/dataset/c48669a3-045b-400d-b730-48aafe8c5ee6',
  note: null,
  latestCountedYear: 2015,
}));

// Made-up hourly values, with a gap of 20 hours.
const HOURS = { '24h': 24, '7d': 168, '30d': 720 };
const POINTS = Array.from({ length: 721 }, (_, i) => ({
  observedAt: new Date(
    Date.UTC(2026, 11, 22, 18) - (720 - i) * 3_600_000,
  ).toISOString(),
  level: 1.24 + Math.sin(i / 40) * 0.2 - (720 - i) / 2000,
  discharge: 48.6 + Math.sin(i / 40) * 15 - (720 - i) / 40,
})).filter((_, i) => i < 610 || i > 630);

const KIDS_SAMPLES = [
  { metric: 'level', earlier: 1.058, now: 1.24 },
  { metric: 'level', earlier: 1.24, now: 0.9 },
  { metric: 'level', earlier: 1.24, now: 1.24 },
  { metric: 'discharge', earlier: 36.2, now: 48.6 },
  { metric: 'discharge', earlier: 1204, now: 0 },
  { metric: 'level', earlier: null, now: 1.24 },
  { metric: 'level', earlier: 1, now: 1.3 },
  { metric: 'level', earlier: 1, now: 1.013 },
  { metric: 'discharge', earlier: 15.7, now: 12.4 },
  { metric: 'discharge', earlier: null, now: 15.7 },
  { metric: 'discharge', earlier: 15.7, now: null },
] as const;

const noop = () => {};
const row = 'flex flex-wrap items-center gap-4';

export default function Samples({ theme, mode }: Props) {
  useEffect(() => {
    Object.assign(document.documentElement.dataset, { theme, mode });
  }, [theme, mode]);

  // Sample values only, so the controls can be tried with mouse and keyboard.
  const [period, setPeriod] = useState<'24h' | '7d' | '30d'>('7d');
  const [kidsPeriod, setKidsPeriod] = useState<'1h' | '1d'>('1d');
  const [metric, setMetric] = useState<'level' | 'flow'>('level');
  const [chart, setChart] = useState<Metric>('level');
  const [guide, setGuide] = useState<GuideTopic | null>('water-level');
  const [salmon, setSalmon] = useState<string | null>('Sockeye');
  const [salmonOpen, setSalmonOpen] = useState(true);

  return (
    <main className="flex flex-col gap-6 p-4">
      <div className="flex flex-col gap-6 bg-land-light p-4">
        {/* Placed as on a river screen. 106px = two buttons and the gaps. */}
        <div className="relative flex justify-end">
          <div className="absolute top-0 left-0 max-w-[calc(100%-106px)]">
            <RiverBar riverName="Cowichan River" onBack={noop} />
          </div>
          <TopControls
            mode={mode}
            onModeChange={noop}
            theme={theme}
            onThemeChange={noop}
            aboutOpen={false}
            onAboutClick={noop}
          />
        </div>
        <div className="flex justify-end">
          <TopControls
            mode={mode}
            onModeChange={noop}
            theme={theme}
            onThemeChange={noop}
            aboutOpen
            onAboutClick={noop}
          />
        </div>
        <div className={row}>
          <RiverLabel name="Cowichan River" onClick={noop} />
          <RiverLabel name="Cowichan River" onClick={noop} active />
        </div>
      </div>

      <div className={row}>
        <Button>30-day trends</Button>
        <Button variant="quiet">Check again</Button>
        <Button size="large">
          Explore in 3D
          <Icon name="arrow-right" />
        </Button>
        <Button variant="icon" icon="close" label="Close" />
        <Button variant="icon" icon="info" label="About" active />
      </div>

      <div className={row}>
        {mode === 'kids' ? (
          <SegmentedControl
            label="Compare with"
            options={KIDS_PERIODS}
            value={kidsPeriod}
            onChange={setKidsPeriod}
          />
        ) : (
          <SegmentedControl
            label="Chart period"
            options={PERIODS}
            value={period}
            onChange={setPeriod}
          />
        )}
        <SegmentedControl
          label="Measurement"
          options={METRICS}
          value={metric}
          onChange={setMetric}
          look="outline"
        />
      </div>

      <div className="flex flex-wrap items-start gap-4 bg-land-light p-4">
        <InfoBar latest={LATEST} onTrendsClick={noop} />
        <InfoBar latest={{ ...LATEST, level: null }} onTrendsClick={noop} />
        <InfoBar
          latest={LATEST}
          onTrendsClick={noop}
          olderText="Last reading 3 hours ago"
        />
        <InfoBar latest={{ ...LATEST, discharge: 0 }} onTrendsClick={noop} />
        <StatusCard status="loading" onRetry={noop} />
        <StatusCard status="error" onRetry={noop} />
        <StatusCard status="empty" onRetry={noop} />
      </div>

      <div className="flex flex-wrap items-start gap-4 bg-water-bottom p-4">
        <SpeciesPanel
          mode={mode}
          met={['Chum', 'Pink']}
          loading={false}
          onRetry={() => {}}
          species={SPECIES}
          selected={salmon}
          onSelect={setSalmon}
          open={salmonOpen}
          onOpenChange={setSalmonOpen}
        />
        <SpeciesPanel
          mode={mode}
          met={['Chum', 'Pink']}
          loading={false}
          onRetry={() => {}}
          species={SPECIES.slice(1, 3)}
          selected={null}
          onSelect={noop}
          open
          onOpenChange={noop}
        />
        <SpeciesPanel
          mode={mode}
          met={['Chum', 'Pink']}
          loading={false}
          onRetry={() => {}}
          species={[]}
          selected={null}
          onSelect={noop}
          open
          onOpenChange={noop}
        />
        <SpeciesPanel
          mode={mode}
          met={['Chum', 'Pink']}
          loading={false}
          onRetry={() => {}}
          species={SPECIES}
          selected={null}
          onSelect={noop}
          open={false}
          onOpenChange={noop}
        />
      </div>

      <div className="flex flex-wrap items-start gap-4 bg-land-light p-4">
        {[POINTS.slice(-HOURS[period]), []].map((points) => (
          <ChartPanel
            key={points.length}
            metric={chart}
            onMetricChange={setChart}
            period={period}
            onPeriodChange={setPeriod}
            points={points}
            value={points.at(-1)?.[chart] ?? null}
            onClose={noop}
            place="Cowichan River"
            stationNumber="08HA011"
          />
        ))}
        {KIDS_SAMPLES.map((sample, i) => (
          <KidsPanel
            key={i}
            {...sample}
            onMetricChange={noop}
            period={kidsPeriod}
            minutesAgo={62}
            onPeriodChange={setKidsPeriod}
            onClose={noop}
            place="Cowichan River"
            stationNumber="08HA011"
          />
        ))}
      </div>

      <div className="flex flex-wrap items-start gap-4 bg-land-light p-4">
        <GuideAccordion
          open={guide}
          onOpenChange={setGuide}
          onSourcesClick={noop}
          onClose={noop}
        />
        <SourcesPanel onClose={noop} />
      </div>

      <div className="flex flex-col gap-4 bg-sea-light">
        <div className="relative h-[700px]">
          <MapHero
            title="Explore"
            highlight="BC’s rivers"
            onStart={noop}
            rivers={[]}
            activeRiver={null}
            onSelectRiver={noop}
          >
            Follow a river in 3D, compare 30 days of water levels and flow
            rates, and explore past salmon records.
          </MapHero>
        </div>
        {/* The text is white: in the app the scene is dark here. */}
        <div className="bg-water-night py-4">
          <SceneControls
            underwater={false}
            onDive={noop}
            onBackToSurface={noop}
          />
        </div>
        <div className="p-4">
          <SceneControls underwater onDive={noop} onBackToSurface={noop} />
        </div>
      </div>
    </main>
  );
}
