import { Icon } from '@/src/components/icons';

type Props = {
  name: string;
  onClick: () => void;
  /** Just pressed: filled ink, with a check mark. */
  selected?: boolean;
  /** Another river is selected. */
  faded?: boolean;
};

export default function RiverLabel({
  name,
  onClick,
  selected = false,
  faded = false,
}: Props) {
  const look = selected
    ? 'bg-ink text-surface'
    : `${faded ? 'bg-surface/70' : 'bg-surface'} text-ink`;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={selected || undefined}
      className={`inline-flex min-h-11 items-center gap-1 rounded-sm px-3 text-std-title whitespace-nowrap shadow-panel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent kids:rounded-kids kids:border-3 kids:border-kids-line kids:text-kids-title kids:shadow-kids-box ${look}`}
    >
      {name}
      <Icon
        name={selected ? 'check' : 'river-chevron'}
        size={18}
        className={selected ? undefined : 'text-accent'}
      />
    </button>
  );
}
