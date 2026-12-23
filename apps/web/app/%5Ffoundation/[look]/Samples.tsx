'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@/src/components/icons';
import RiverBar from '@/src/components/map-ui/RiverBar';
import RiverLabel from '@/src/components/map-ui/RiverLabel';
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
          <RiverLabel name="Cowichan River" onClick={noop} selected />
          <RiverLabel name="Cowichan River" onClick={noop} faded />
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
    </main>
  );
}
