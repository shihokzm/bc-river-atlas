import type { ComponentProps } from 'react';

type Props = Omit<ComponentProps<'section'>, 'className'> & {
  /**
   * "card" is 360px wide. "dialog" is 360px with more padding.
   * "wide" is a dialog with room for two columns. All shrink to fit.
   */
  size?: 'card' | 'dialog' | 'wide';
};

const sizes = {
  card: 'w-[360px] gap-3 p-3',
  dialog: 'max-h-full w-[360px] gap-3 overflow-y-auto p-5',
  wide: 'max-h-full w-[720px] gap-3 overflow-y-auto p-5',
};

/** The box every card and dialog sits in. */
export default function Panel({ size = 'card', ...props }: Props) {
  return (
    <section
      {...props}
      className={`flex max-w-full flex-col rounded-panel bg-surface text-ink shadow-panel kids:rounded-kids kids:border-3 kids:border-kids-line kids:shadow-kids-box ${sizes[size]}`}
    />
  );
}
