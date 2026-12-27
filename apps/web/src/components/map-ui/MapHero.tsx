import type { ReactNode } from 'react';
import Image from 'next/image';
import Logo from '@/src/components/Logo';
import KidsSteps from './KidsSteps';
import RiverLabel from './RiverLabel';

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
  /** The list takes the place of the names on the map on a very small screen,
   * and on every screen when the map cannot be shown. */
  rivers: { id: string; name: string }[];
  activeRiver: string | null;
  onSelectRiver: (id: string) => void;
  /** Why the map cannot be shown. */
  problem?: string | null;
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
  rivers,
  activeRiver,
  onSelectRiver,
  problem,
}: Props) {
  return (
    <div className="pointer-events-none absolute inset-0 text-ink">
      {/* The soft wash, under the river names: a band at the top on a phone, a round glow behind the text from 640px. */}
      <div className="absolute inset-x-0 top-0 z-1 h-[320px] bg-linear-to-b from-wash via-wash/80 via-60% to-transparent sm:hidden listed:hidden" />
      <div className="absolute top-[58%] left-[110px] z-1 hidden portrait:top-[82%] h-[820px] w-[660px] -translate-1/2 bg-radial-[closest-side] from-wash from-25% via-wash/75 via-55% to-transparent sm:block lg:w-[860px] listed:hidden" />
      <div className="absolute inset-0 z-1 hidden bg-wash/75 listed:block" />
      <Logo className="absolute top-[25px] left-3 z-3 h-[18px] max-[359px]:h-[13px] short:top-[22px] short:left-4 short:h-6 listed:max-[359px]:h-[13px] w-auto sm:top-[42px] sm:left-[54px] sm:h-[30px] night:hidden" />
      <Logo
        tone="white"
        className="absolute top-[25px] left-3 z-3 hidden h-[18px] max-[359px]:h-[13px] short:top-[22px] short:left-4 short:h-6 listed:max-[359px]:h-[13px] w-auto sm:top-[42px] sm:left-[54px] sm:h-[30px] night:block"
      />
      <div className="absolute inset-x-4 top-20 z-3 flex flex-col gap-4 sm:top-[53%] sm:right-auto sm:left-[54px] sm:-translate-y-1/2 sm:gap-7 kids:sm:top-[58%] sm:portrait:top-auto short:top-17 short:left-4 short:translate-y-0 short:gap-3 sm:portrait:bottom-16 sm:portrait:translate-y-0 kids:sm:portrait:top-auto kids:gap-7 kids:sm:gap-16 listed:pointer-events-auto listed:inset-x-0 listed:top-16 listed:bottom-18 listed:flex-row listed:flex-wrap listed:content-start listed:items-start listed:gap-x-10 listed:gap-y-4 listed:translate-y-0 listed:overflow-y-auto listed:px-4 listed:py-2 listed:sm:top-28 listed:sm:px-[54px] listed:short:top-14 listed:short:bottom-12 listed:short:px-4">
        <div className="contents listed:flex listed:w-[330px] listed:max-w-full listed:flex-col listed:gap-3 listed:short:w-[220px]">
          <h1
            data-map-title
            tabIndex={-1}
            className="outline-none text-std-metric tracking-[-0.05em] sm:text-[72px] sm:leading-[72px] kids:text-kids-metric kids:tracking-[-0.02em] kids:sm:text-[56px] kids:sm:leading-[60px] short:text-[36px] short:leading-[40px]"
          >
            <span className="whitespace-nowrap">{title}</span>
            <br />
            <span className="relative isolate inline-block whitespace-nowrap text-accent kids:text-ink kids:before:absolute kids:before:inset-x-[-3px] kids:before:bottom-[2px] kids:before:-z-1 kids:before:h-[9px] kids:before:bg-kids-fill kids:before:[clip-path:polygon(0_20%,100%_0,98.5%_75%,0_100%)] kids:sm:before:h-[14px] short:before:h-[9px]">
              {highlight}
            </span>
          </h1>
          <p className="max-w-[300px] text-[16px] leading-[24px] sm:max-w-[330px] sm:text-[18px] sm:leading-[27px] kids:hidden short:max-w-[220px] short:text-[15px] short:leading-[21px]">
            {children}
          </p>
          <p className="hidden items-center gap-2 text-std-label whitespace-nowrap not-kids:max-sm:flex not-kids:tight:flex short:flex listed:hidden">
            <Image
              src="/map-pins/river-pin-prompt.svg"
              alt=""
              width={27}
              height={27}
            />
            <span>
              <span className="pointer-coarse:hidden">Click</span>
              <span className="hidden pointer-coarse:inline">Tap</span> any
              river name to start.
            </span>
          </p>
          <div className="hidden kids:block short:hidden listed:hidden">
            <KidsSteps onStart={onStart} />
          </div>
          {problem && (
            <p role="alert" className="text-std-body kids:text-kids-body">
              {problem} Choose a river from the list.
            </p>
          )}
        </div>
        <nav aria-label="Rivers" className="hidden listed:block">
          <ul className="flex flex-col items-start gap-2">
            {rivers.map(({ id, name }) => (
              <li key={id}>
                <RiverLabel
                  id={id}
                  name={name}
                  active={activeRiver === id}
                  onClick={() => onSelectRiver(id)}
                />
              </li>
            ))}
          </ul>
        </nav>
        {/* It hangs below the text, so the text does not move. */}
        <div className="absolute top-full left-0 mt-6 hidden sm:landscape:block kids:sm:landscape:hidden short:hidden listed:hidden">
          {preview}
        </div>
      </div>
    </div>
  );
}
