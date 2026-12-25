import type { ReactNode } from 'react';
import Image from 'next/image';
import { Icon } from '@/src/components/icons';
import Logo from '@/src/components/Logo';

type Props = {
  /** First line of the heading. */
  title: string;
  /** Second line. In Kids it has the yellow highlight. */
  highlight: string;
  /** The text under the heading. */
  children: ReactNode;
};

/**
 * The logo and the introduction on the map screen. It fills its parent, and
 * lets clicks through to the map. On a phone the text sits under the logo.
 */
export default function MapHero({ title, highlight, children }: Props) {
  return (
    <div className="pointer-events-none absolute inset-0 text-ink">
      <div className="absolute inset-x-0 top-0 h-[350px] bg-linear-to-b from-wash via-wash/80 via-60% to-transparent sm:inset-y-0 sm:right-auto sm:h-auto sm:w-[480px] sm:bg-linear-to-r sm:via-wash/70 sm:via-45%" />
      <Logo className="absolute top-[25px] left-3 h-[18px] w-auto sm:top-[42px] sm:left-[54px] sm:h-[30px] night:hidden" />
      <Logo
        tone="white"
        className="absolute top-[25px] left-3 hidden h-[18px] w-auto sm:top-[42px] sm:left-[54px] sm:h-[30px] night:block"
      />
      <div className="absolute top-20 left-4 flex max-w-[320px] flex-col gap-4 sm:top-[61%] sm:left-[54px] sm:-translate-y-1/2 sm:gap-7">
        <h1 className="text-std-metric tracking-[-0.05em] sm:text-[72px] sm:leading-[72px] kids:text-kids-metric kids:leading-[1.4] kids:tracking-normal kids:sm:text-[64px] kids:sm:leading-[1.4]">
          <span className="whitespace-nowrap">{title}</span>
          <br />
          <span className="whitespace-nowrap kids:rounded-sm kids:bg-kids-fill kids:px-2 kids:text-kids-on">
            {highlight}
          </span>
        </h1>
        <p className="max-w-[280px] text-[16px] leading-[24px] sm:text-[18px] sm:leading-[27px]">
          {children}
        </p>
        <p className="flex items-center gap-2 text-std-label whitespace-nowrap kids:text-kids-title">
          <Image
            src="/map-pins/river-pin-prompt.svg"
            alt=""
            width={27}
            height={27}
          />
          Select a river to explore in 3D
          <Icon name="arrow-right" className="ml-2 hidden sm:block" />
        </p>
      </div>
    </div>
  );
}
