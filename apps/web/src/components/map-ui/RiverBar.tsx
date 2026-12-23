import { Icon } from '@/src/components/icons';

type Props = {
  riverName: string;
  onBack: () => void;
};

export default function RiverBar({ riverName, onBack }: Props) {
  return (
    <div className="inline-flex h-13 max-w-full items-center rounded-md bg-surface text-ink shadow-panel kids:rounded-kids kids:border-3 kids:border-kids-line kids:shadow-kids-box">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to map"
        className="flex h-full shrink-0 items-center gap-1 rounded-md px-3 text-std-button focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent kids:text-kids-button"
      >
        <Icon name="chevron-left" />
        Map
      </button>
      <span aria-hidden="true" className="h-6 w-px shrink-0 bg-line" />
      <h1 className="truncate px-3 text-std-title kids:text-kids-title">
        {riverName}
      </h1>
    </div>
  );
}
