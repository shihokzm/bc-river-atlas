import type { ReactNode } from 'react';
import Image from 'next/image';
import Logo from '@/src/components/Logo';
import KidsSteps from './KidsSteps';

type Props = {
  /** First line of the heading. */
  title: string;
  /** Second line. In Kids it has a yellow line under it. */
  highlight: string;
  /** The text under the heading. Kids shows the four steps in its place. */
  children: ReactNode;
  /** Standard: the river under the pointer (RiverPreview). */
  preview?: ReactNode;
  /** Kids: the first picture was pressed. It shows the Cowichan River. */
  onStart: () => void;
};

/**
 * The logo and the introduction on the map screen. It fills its parent, and
 * lets clicks through to the map. On a phone the text sits under the logo.
 */
export default function MapHero({
  title,
  highlight,
  children,
  preview,
  onStart,
}: Props) {
  return (
    <div className="pointer-events-none absolute inset-0 text-ink">
      {/* The soft wash: a band at the top on a phone, a round glow behind the text from 640px. */}
      <div className="absolute inset-x-0 top-0 h-[320px] bg-linear-to-b from-wash via-wash/80 via-60% to-transparent sm:hidden" />
      <div className="absolute top-[58%] left-[110px] hidden portrait:top-[82%] h-[820px] w-[660px] -translate-1/2 bg-radial-[closest-side] from-wash from-25% via-wash/75 via-55% to-transparent sm:block lg:w-[860px]" />
      <Logo className="absolute top-[25px] left-3 h-[18px] w-auto sm:top-[42px] sm:left-[54px] sm:h-[30px] night:hidden" />
      <Logo
        tone="white"
        className="absolute top-[25px] left-3 hidden h-[18px] w-auto sm:top-[42px] sm:left-[54px] sm:h-[30px] night:block"
      />
      <div className="absolute inset-x-4 top-20 flex flex-col gap-4 sm:top-[53%] sm:right-auto sm:left-[54px] sm:-translate-y-1/2 sm:gap-7 kids:sm:top-[58%] sm:portrait:top-auto short:top-[92px] short:translate-y-0 short:gap-3 sm:portrait:bottom-16 sm:portrait:translate-y-0 kids:sm:portrait:top-auto kids:gap-7 kids:sm:gap-16">
        <h1 className="text-std-metric tracking-[-0.05em] sm:text-[72px] sm:leading-[72px] kids:text-kids-metric kids:tracking-[-0.02em] kids:sm:text-[56px] kids:sm:leading-[60px] short:text-[36px] short:leading-[40px]">
          <span className="whitespace-nowrap">{title}</span>
          <br />
          <span className="relative isolate inline-block whitespace-nowrap text-accent kids:text-ink kids:before:absolute kids:before:inset-x-[-3px] kids:before:bottom-[2px] kids:before:-z-1 kids:before:h-[9px] kids:before:bg-kids-fill kids:before:[clip-path:polygon(0_20%,100%_0,98.5%_75%,0_100%)] kids:sm:before:h-[14px] short:before:h-[9px]">
            {highlight}
          </span>
        </h1>
        <p className="max-w-[300px] text-[16px] leading-[24px] sm:max-w-[330px] sm:text-[18px] sm:leading-[27px] kids:hidden short:max-w-[270px] short:text-[15px] short:leading-[21px]">
          {children}
        </p>
        <p className="hidden items-center gap-2 text-std-label whitespace-nowrap not-kids:max-sm:flex not-kids:tight:flex short:flex">
          <Image
            src="/map-pins/river-pin-prompt.svg"
            alt=""
            width={27}
            height={27}
          />
          <span>
            <span className="pointer-coarse:hidden">Click</span>
            <span className="hidden pointer-coarse:inline">Tap</span> any river
            name to start.
          </span>
        </p>
        <div className="hidden kids:block short:hidden">
          <KidsSteps onStart={onStart} />
        </div>
        {/* It hangs below the text, so the text does not move. */}
        <div className="absolute top-full left-0 mt-6 hidden sm:landscape:block kids:sm:landscape:hidden short:hidden">
          {preview}
        </div>
      </div>
    </div>
  );
}
