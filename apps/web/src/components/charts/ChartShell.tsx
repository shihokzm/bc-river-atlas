import type { ReactNode } from 'react';
import Panel from '@/src/components/ui/Panel';
import PanelIconButton from '@/src/components/ui/PanelIconButton';
import SegmentedControl from '@/src/components/ui/SegmentedControl';
import SourceLink from '@/src/components/ui/SourceLink';

export type Metric = 'level' | 'discharge';

type Props = {
  metric: Metric;
  onMetricChange: (metric: Metric) => void;
  onClose: () => void;
  /** The river name, shown at the bottom. */
  place: string;
  stationNumber: string;
  /** The chart. */
  children: ReactNode;
};

const METRICS = [
  { value: 'level', label: 'Water level' },
  { value: 'discharge', label: 'Flow rate' },
] as const;

/** The panel around every chart: metric tabs, close button and source. */
export default function ChartShell({
  metric,
  onMetricChange,
  onClose,
  place,
  stationNumber,
  children,
}: Props) {
  return (
    // The page moves the focus here when the chart opens.
    <Panel size="chart" aria-label="River trends" tabIndex={-1}>
      <div className="flex items-center justify-between gap-2">
        <SegmentedControl
          label="Measurement"
          options={METRICS}
          value={metric}
          onChange={onMetricChange}
          look="outline"
        />
        <PanelIconButton
          icon="chevron-down"
          label="Close chart"
          onClick={onClose}
        />
      </div>
      {children}
      <div className="flex items-center justify-between gap-3 text-std-meta text-ink-3 kids:text-kids-meta">
        {place}
        <SourceLink stationNumber={stationNumber} />
      </div>
    </Panel>
  );
}
