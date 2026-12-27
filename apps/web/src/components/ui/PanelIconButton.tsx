import type { ComponentProps } from 'react';
import { Icon, type IconName } from '@/src/components/icons';

type Props = Omit<
  ComponentProps<'button'>,
  'children' | 'className' | 'aria-label'
> & {
  icon: IconName;
  /** Read by screen readers, because there is no visible text. */
  label: string;
};

/** Closes or folds a panel. No fill or shadow, because it sits inside one. */
export default function PanelIconButton({ icon, label, ...native }: Props) {
  return (
    <button
      type="button"
      {...native}
      aria-label={label}
      className="flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Icon name={icon} />
    </button>
  );
}
