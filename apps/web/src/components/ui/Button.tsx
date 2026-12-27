import type { ComponentProps, ReactNode } from 'react';
import { Icon, type IconName } from '@/src/components/icons';

// Other native button props (onClick, disabled, aria-*) pass through.
type NativeProps = Omit<
  ComponentProps<'button'>,
  'children' | 'className' | 'aria-label'
> & { [data: `data-${string}`]: unknown };

type TextProps = {
  /** "reading" is the button of the reading card. On a phone it is ink and 36px high. */
  variant?: 'primary' | 'quiet' | 'reading';
  /** "large" is 52px high, for "Explore in 3D". */
  size?: 'default' | 'large';
  children: ReactNode;
};

type IconOnlyProps = {
  variant: 'icon';
  icon: IconName;
  /** Read by screen readers, because there is no visible text. */
  label: string;
  /** Filled ink, for example while the dialog it opens is open. */
  active?: boolean;
};

type Props = NativeProps & (TextProps | IconOnlyProps);

const base =
  'inline-flex shrink-0 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent kids:border-3 kids:border-kids-line kids:shadow-kids-box';

const textBase =
  'gap-1 rounded-md px-4 text-std-button kids:rounded-kids kids:text-kids-button';

const looks = {
  primary: 'bg-accent text-on-accent kids:bg-kids-fill kids:text-kids-on',
  quiet: 'bg-surface-2 text-ink',
  reading:
    'bg-accent text-on-accent kids:bg-kids-fill kids:text-kids-on relative after:absolute after:-inset-1 max-sm:min-h-9 max-sm:gap-1.5 max-sm:rounded-sm max-sm:bg-ink max-sm:px-3 max-sm:text-[14px] max-sm:text-surface max-sm:kids:rounded-sm max-sm:kids:border-0 max-sm:kids:bg-ink max-sm:kids:text-[14px] max-sm:kids:text-surface max-sm:kids:shadow-none',
  icon: 'relative size-11 rounded-full after:absolute after:-inset-1 max-sm:size-9 max-sm:shadow-panel max-sm:kids:border-0 max-sm:kids:shadow-panel',
};

export default function Button(props: Props) {
  if (props.variant === 'icon') {
    const { variant, icon, label, active = false, ...native } = props;
    return (
      <button
        type="button"
        {...native}
        aria-label={label}
        className={`${base} ${looks[variant]} ${
          active
            ? 'bg-ink text-surface'
            : 'bg-surface/85 text-ink kids:bg-surface max-sm:bg-surface'
        }`}
      >
        <Icon name={icon} className="max-sm:size-5" />
      </button>
    );
  }

  const { variant = 'primary', size = 'default', children, ...native } = props;
  return (
    <button
      type="button"
      {...native}
      className={`${base} ${textBase} ${looks[variant]} ${
        size === 'large' ? 'min-h-13' : 'min-h-11'
      }`}
    >
      {children}
    </button>
  );
}
