import Button from '@/src/components/ui/Button';
import ChartShell, { type Metric } from './ChartShell';

type Props = {
  metric: Metric;
  onMetricChange: (metric: Metric) => void;
  /** "Try again". */
  onRetry: () => void;
  onClose: () => void;
  place: string;
  stationNumber: string;
};

/** Takes the place of the chart, in both modes, when its data could not load. */
export default function ChartStatus({ onRetry, ...shell }: Props) {
  return (
    <ChartShell {...shell}>
      <div role="alert" className="flex flex-col items-start gap-3 py-3">
        <p className="text-std-title kids:text-kids-title">
          Can&apos;t load the chart
        </p>
        <p className="text-std-body text-ink-2 kids:text-kids-body">
          The past readings for this river did not load.
        </p>
        <Button onClick={onRetry}>Try again</Button>
      </div>
    </ChartShell>
  );
}
