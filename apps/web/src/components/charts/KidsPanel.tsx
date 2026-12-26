import SegmentedControl from '@/src/components/ui/SegmentedControl';
import ChartShell, { type Metric } from './ChartShell';
import CompareSentence from './CompareSentence';
import FlowCompare from './FlowCompare';
import { earlierText, flowText, levelText } from './kidsText';
import WaterCompare from './WaterCompare';

export type KidsPeriod = '1h' | '1d';

type Props = {
  metric: Metric;
  onMetricChange: (metric: Metric) => void;
  period: KidsPeriod;
  onPeriodChange: (period: KidsPeriod) => void;
  /** The selected metric at the earlier reading, in m or m³/s. */
  earlier: number | null;
  /** Minutes between the earlier and the latest reading. Shown for 1 hour. */
  minutesAgo: number;
  /** The latest value of the selected metric, in m or m³/s. */
  now: number | null;
  onClose: () => void;
  place: string;
  stationNumber: string;
};

const PERIODS = [
  { value: '1h', label: '1 hour' },
  { value: '1d', label: '1 day' },
] as const;

const NOW_LABELS = { '1h': 'Now', '1d': 'Today' };

/** The Kids chart panel. It takes the place of ChartPanel in Kids mode. */
export default function KidsPanel({
  metric,
  period,
  onPeriodChange,
  earlier,
  minutesAgo,
  now,
  ...shell
}: Props) {
  const labels = {
    earlierLabel: earlierText(period, minutesAgo),
    nowLabel: NOW_LABELS[period],
  };
  return (
    <ChartShell metric={metric} {...shell}>
      <div className="self-start">
        <SegmentedControl
          label="Compare with"
          options={PERIODS}
          value={period}
          onChange={onPeriodChange}
        />
      </div>
      {earlier === null || now === null ? (
        <CompareSentence icon="missing">
          A reading is missing, so there is nothing to compare.
        </CompareSentence>
      ) : metric === 'level' ? (
        <WaterCompare
          {...labels}
          earlier={earlier}
          now={now}
          {...levelText(earlier, now, period, minutesAgo)}
        />
      ) : (
        <FlowCompare
          {...labels}
          earlier={earlier}
          now={now}
          sentence={flowText(now)}
        />
      )}
    </ChartShell>
  );
}
