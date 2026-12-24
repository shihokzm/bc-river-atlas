import type { ComponentProps } from 'react';

type Props = Omit<ComponentProps<'section'>, 'className'>;

/** The box every card sits in. 360px wide, or less when there is no room. */
export default function Panel(props: Props) {
  return (
    <section
      {...props}
      className="flex w-[360px] max-w-full flex-col gap-3 rounded-panel bg-surface p-3 text-ink shadow-panel kids:rounded-kids kids:border-3 kids:border-kids-line kids:shadow-kids-box"
    />
  );
}
