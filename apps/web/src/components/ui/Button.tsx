import type { ComponentProps, ReactNode } from 'react';
import { Icon, type IconName } from '@/src/components/icons';

// Other native button props (onClick, disabled, aria-*) pass through.
type NativeProps = Omit<
  ComponentProps<'button'>,
  'children' | 'className' | 'aria-label'
>;

type TextProps = {
  variant?: 'primary' | 'quiet';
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
  icon: 'size-11 rounded-full',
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
            : 'bg-surface/85 text-ink kids:bg-surface'
        }`}
      >
        <Icon name={icon} />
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
