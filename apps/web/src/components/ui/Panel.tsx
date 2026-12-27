import type { ComponentProps } from 'react';

type Props = Omit<ComponentProps<'section'>, 'className'> & {
  /**
   * "card" is 360px wide. "reading" is a card that is smaller on a phone.
   * "chart" is a card that scrolls inside when the screen is too low. "dialog" is 360px with more padding.
   * "wide" is a dialog with room for two columns. All shrink to fit.
   */
  size?: 'card' | 'reading' | 'chart' | 'dialog' | 'wide';
};

const sizes = {
  card: 'w-[360px] gap-3 p-3',
  reading:
    'short:max-[30rem]:max-h-[calc(100dvh-116px)] short:max-[30rem]:overflow-y-auto w-[360px] gap-3 p-3 max-sm:w-[326px] max-sm:p-4 max-sm:kids:rounded-panel max-sm:kids:border-0 max-sm:kids:shadow-panel',
  // The room between the top bar (on desktop, the reading card) and the bottom of the screen.
  chart:
    'max-h-[calc(100dvh-182px)] w-[360px] gap-3 overflow-y-auto overscroll-contain p-3 sm:max-h-[calc(100dvh-306px)] short:max-h-[calc(100dvh-96px)] short:max-sm:max-h-[calc(100dvh-88px)]',
  dialog: 'max-h-full w-[360px] gap-3 overflow-y-auto p-5',
  wide: 'max-h-full w-[720px] gap-3 overflow-y-auto p-5',
};

/** The box every card and dialog sits in. */
export default function Panel({ size = 'card', ...props }: Props) {
  return (
    <section
      {...props}
      className={`flex max-w-full flex-col outline-none rounded-panel bg-surface text-ink shadow-panel kids:rounded-kids kids:border-3 kids:border-kids-line kids:shadow-kids-box ${sizes[size]}`}
    />
  );
}
