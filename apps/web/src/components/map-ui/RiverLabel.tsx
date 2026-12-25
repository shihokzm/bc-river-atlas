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
    // 36px high. The invisible border makes it 44px to press.
    <button
      type="button"
      onClick={onClick}
      aria-current={selected || undefined}
      className={`relative inline-flex h-9 items-center gap-1 rounded-sm px-[14px] text-std-label tracking-[-0.02em] whitespace-nowrap shadow-panel after:absolute after:-inset-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent kids:rounded-kids kids:border-3 kids:border-kids-line kids:text-kids-title kids:shadow-kids-box ${look}`}
    >
      {name}
      <Icon name={selected ? 'check' : 'river-chevron'} size={16} />
    </button>
  );
}
