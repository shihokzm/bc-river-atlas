import { Icon } from '@/src/components/icons';
import Button from '@/src/components/ui/Button';
import Panel from '@/src/components/ui/Panel';
import ReadingCells from './ReadingCells';

type Props = {
  /** "empty": the request worked, but there are no readings. */
  status: 'loading' | 'error' | 'empty';
  /** "Try again" and "Check again". */
  onRetry: () => void;
};

const bar = <span className="block h-10 rounded-sm bg-line" />;

export default function StatusCard({ status, onRetry }: Props) {
  if (status === 'loading') {
    return (
      <Panel size="reading" role="status">
        <ReadingCells level={bar} flow={bar} />
        <p className="text-std-body text-ink-2 kids:text-kids-body">
          Loading river data…
        </p>
      </Panel>
    );
  }

  const isError = status === 'error';
  return (
    <Panel size="reading" role={isError ? 'alert' : 'status'}>
      <p className="flex items-center gap-1 text-std-title kids:text-kids-title">
        <Icon name={isError ? 'offline' : 'clock'} />
        {isError ? "Can't reach river data" : 'No readings available'}
      </p>
      <div>
        <Button variant={isError ? 'primary' : 'quiet'} onClick={onRetry}>
          {isError ? 'Try again' : 'Check again'}
        </Button>
      </div>
    </Panel>
  );
}
