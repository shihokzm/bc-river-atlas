import type { ReactNode } from 'react';

type Props = {
  /** First line of the heading. */
  title: string;
  /** Second line, in the accent colour. */
  highlight: string;
  /** The text under the heading. */
  children: ReactNode;
};

/**
 * The introduction on the map screen. The wash fades to the right and fills the
 * height of its parent. On a phone it fades down, from the top of the screen.
 */
export default function MapHero({ title, highlight, children }: Props) {
  return (
    <div className="flex max-w-[600px] flex-col gap-4 bg-linear-to-b from-surface via-surface/80 via-75% to-transparent px-4 pt-32 pb-12 sm:h-full sm:justify-center sm:bg-linear-to-r sm:py-6">
      <h1 className="text-std-metric text-ink sm:text-[64px] sm:leading-[1.1] kids:text-kids-metric kids:leading-[1.4] kids:sm:text-[64px] kids:sm:leading-[1.4]">
        {title}
        <br />
        <span className="box-decoration-clone text-accent kids:rounded-sm kids:bg-kids-fill kids:px-2 kids:text-kids-on">
          {highlight}
        </span>
      </h1>
      <p className="max-w-[420px] text-[18px] leading-[1.5] text-ink-2">
        {children}
      </p>
    </div>
  );
}
