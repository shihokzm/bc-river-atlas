import type { ComponentProps } from 'react';
import { Icon, type IconName } from '@/src/components/icons';

type Props = Omit<ComponentProps<'button'>, 'className'> & { icon: IconName };

/** A 48px button that sits on the 3D scene. */
export default function Pill({ icon, children, ...native }: Props) {
  return (
    <button
      type="button"
      {...native}
      className="relative inline-flex whitespace-nowrap h-12 after:absolute after:-inset-1 short:max-[35rem]:h-9 items-center gap-1 rounded-full bg-surface px-4 text-std-button text-ink shadow-panel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent kids:border-3 kids:border-kids-line kids:text-kids-button kids:shadow-kids-box"
    >
      <Icon name={icon} />
      {children}
    </button>
  );
}
