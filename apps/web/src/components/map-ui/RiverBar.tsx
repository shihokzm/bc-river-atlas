import { Icon } from '@/src/components/icons';

type Props = {
  riverName: string;
  onBack: () => void;
};

export default function RiverBar({ riverName, onBack }: Props) {
  return (
    <div className="inline-flex h-13 max-w-full items-center rounded-md bg-surface text-ink shadow-panel kids:rounded-kids kids:border-3 kids:border-kids-line kids:shadow-kids-box max-sm:h-9 max-sm:rounded-sm max-sm:kids:rounded-sm max-sm:kids:border-0 max-sm:kids:shadow-panel">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to map"
        className="relative flex h-full shrink-0 items-center gap-1 rounded-md px-3 text-std-button after:absolute after:-inset-1 max-sm:gap-0.5 max-sm:pr-1.5 max-sm:pl-1 max-sm:tracking-[-0.02em] max-sm:text-[13px] max-sm:kids:text-[13px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent kids:text-kids-button"
      >
        <Icon name="chevron-left" className="max-sm:size-4" />
        <span className="max-sm:hidden">Map</span>
      </button>
      <span
        aria-hidden="true"
        className="h-6 w-px max-sm:h-[18px] shrink-0 bg-line"
      />
      <h1
        data-river-title
        tabIndex={-1}
        className="outline-none truncate px-3 text-std-title max-sm:pr-2 max-sm:pl-1.5 max-sm:text-[13px] max-sm:tracking-[-0.02em] kids:text-kids-title max-sm:kids:text-[13px]"
      >
        {riverName}
      </h1>
    </div>
  );
}
