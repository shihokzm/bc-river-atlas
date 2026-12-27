import SegmentedControl from '@/src/components/ui/SegmentedControl';
import ChartShell, { type Metric } from './ChartShell';
import CompareSentence from './CompareSentence';
import FlowCompare from './FlowCompare';
import { earlierText, flowChangeText, flowText, toLitres } from './kidsText';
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

const litres = new Intl.NumberFormat('en-CA', { maximumFractionDigits: 0 });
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
      {metric === 'level' ? (
        earlier === null || now === null ? (
          <CompareSentence
            comparison={{
              icon: 'missing',
              text: 'Not enough data to compare yet.',
            }}
          />
        ) : (
          <WaterCompare {...labels} earlier={earlier} now={now} />
        )
      ) : now === null ? (
        <CompareSentence
          comparison={{
            icon: 'missing',
            text: 'No flow reading is available right now.',
          }}
        />
      ) : earlier === null ? (
        // Only the current flow and what it could fill.
        <CompareSentence
          heading={`${litres.format(toLitres(now))} litres per second`}
          comparison={flowText(now)}
        />
      ) : (
        <FlowCompare
          {...labels}
          earlier={earlier}
          now={now}
          change={flowChangeText(earlier, now, period, minutesAgo)}
        />
      )}
    </ChartShell>
  );
}
