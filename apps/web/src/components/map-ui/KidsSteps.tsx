import type { ReactNode } from 'react';
import Image from 'next/image';
import stamp from '@/src/components/cards/SalmonBook.module.css';

const frame = 'overflow-hidden rounded-[5px] border-4 border-surface';

function MapPicture() {
  return (
    // Framed like the river names on the map.
    <div className="relative size-full -rotate-3 overflow-hidden rounded-[10px] border-[2.5px] border-b-[5px] border-kids-line">
      <Image
        src="/guide/map.webp"
        alt=""
        fill
        sizes="118px"
        className="object-cover night:brightness-75"
      />
      <span className="absolute top-[24px] left-[3px] rounded-[6px] border-[1.5px] border-b-3 border-kids-line bg-surface px-[6px] py-[3px] text-[11.5px] leading-[14px] font-extrabold tracking-[-0.02em] whitespace-nowrap">
        Cowichan River ›
      </span>
      <svg
        viewBox="0 0 20 22"
        className="absolute top-[42px] left-[70px] w-[19px] fill-ink stroke-surface stroke-[1.5] pointer-coarse:hidden"
      >
        <path d="M2 2l5 17 3.6-5.6 5 5 2.8-2.8-5-5L19 7z" />
      </svg>
    </div>
  );
}

function RiverPicture() {
  return (
    <div className={`relative size-full -rotate-5 ${frame}`}>
      <Image
        src="/guide/river.webp"
        alt=""
        fill
        sizes="118px"
        className="object-cover night:brightness-75"
      />
    </div>
  );
}

/** Not a real reading: only the shape of the chart. */
function ChartPicture() {
  const line =
    'M4 30l5 2 4-4 5 1 6-6 5 2 6-6 4 1 5-12 5 10 4-2 6 9 5 1 6 5 6-3 6 1 7-5 6 1 6-4 6 0 6-6';
  return (
    <div className="flex size-full rotate-5 flex-col justify-between rounded-[5px] bg-surface p-[5px]">
      <svg viewBox="0 0 118 44" fill="none" className="w-full">
        <path d={`${line}V44H4z`} className="fill-accent/20" />
        <path d={line} className="stroke-ink stroke-2" strokeLinejoin="round" />
      </svg>
      <span className="flex justify-between text-[11px] leading-[14px] font-extrabold">
        <span>30d ago</span>
        <span>Today</span>
      </span>
    </div>
  );
}

function StampPicture({ name, place }: { name: string; place: string }) {
  return (
    <span className={`absolute drop-shadow-sm ${place}`}>
      <span
        className={`${stamp.stamp} flex h-20 w-[72px] bg-surface p-[6px] text-[11px] font-extrabold`}
      >
        <span className="flex w-full flex-col items-center justify-center gap-2 border border-ink-3/60 bg-surface-2">
          <Image
            src={`/salmon/${name.toLowerCase()}.svg`}
            alt=""
            width={1000}
            height={350}
            className="w-[88%]"
          />
          {name}
        </span>
      </span>
    </span>
  );
}

const STEPS: { text: ReactNode; picture: ReactNode; place: string }[] = [
  {
    text: (
      <>
        <span className="pointer-coarse:hidden">Click</span>
        <span className="hidden pointer-coarse:inline">Tap</span> a river name{' '}
        <br className="max-lg:hidden" />
        on the map
      </>
    ),
    picture: <MapPicture />,
    place: 'lg:left-[14px] lg:top-0',
  },
  {
    text: 'Follow the river in 3D',
    picture: <RiverPicture />,
    place: 'lg:left-[200px] lg:top-0',
  },
  {
    text: 'Check water levels & flow',
    picture: <ChartPicture />,
    place: 'lg:left-[200px] lg:top-[168px]',
  },
  {
    text: (
      <>
        Collect <br className="max-lg:hidden" />
        salmon stamps
      </>
    ),
    picture: (
      <>
        <StampPicture name="Coho" place="left-[8px] top-[2px] -rotate-8" />
        <StampPicture name="Sockeye" place="left-[38px] top-0 rotate-6" />
      </>
    ),
    place: 'lg:left-0 lg:top-[168px]',
  },
];

// The small white marks on the path: x, y and angle.
const MARKS = [
  [196, 35, 0],
  [373, 74, 30],
  [391, 128, 0],
  [373, 182, -30],
  [176, 214, 12],
];

const box = 'block h-[49px] w-[74px] lg:h-[78px] lg:w-[118px]';

/** The pictures are drawn at 118 x 78, and made smaller in the row. */
function Picture({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-[78px] w-[118px] origin-top-left text-left drop-shadow-md max-lg:scale-[0.627]">
      {children}
    </div>
  );
}

/** Kids: what to do in the app, as four pictures on a path. On a phone or tablet they are in one row. */
export default function KidsSteps({ onStart }: { onStart: () => void }) {
  return (
    <ol className="relative flex w-full justify-between sm:w-[400px] text-ink lg:block lg:h-[310px] lg:w-[408px]">
      <li
        aria-hidden="true"
        className="absolute inset-x-8 top-5 h-2.5 bg-[color-mix(in_srgb,var(--color-accent)_28%,var(--color-surface))] lg:hidden"
      />
      <li aria-hidden="true" className="absolute inset-0 hidden lg:block">
        <svg viewBox="0 0 408 310" fill="none">
          {/* The same path twice: the wide one is the thin edge. */}
          {['stroke-accent/40 stroke-[29px]', 'stroke-[27px]'].map((look) => (
            <path
              key={look}
              d="M76 46C130 30 200 33 276 42C350 44 391 84 391 128S350 210 276 216C200 232 170 204 80 206"
              className={look}
              stroke="color-mix(in srgb, var(--color-accent) 28%, var(--color-surface))"
            />
          ))}
          {MARKS.map(([x, y, angle]) => (
            <rect
              key={`${x} ${y}`}
              x={x - 7.5}
              y={y - 7.5}
              width="15"
              height="15"
              rx="4"
              transform={`rotate(${angle} ${x} ${y})`}
              className="fill-surface"
            />
          ))}
        </svg>
      </li>
      {STEPS.map(({ text, picture, place }, i) => (
        <li
          key={place}
          className={`relative flex flex-col items-center gap-2 lg:absolute lg:w-[150px] lg:gap-[14px] ${i === 0 ? 'w-[92px]' : 'w-[74px]'} ${place}`}
        >
          {/* The first step is bigger, because it is the one to do now. */}
          {i === 0 ? (
            <button
              type="button"
              aria-label="Open Cowichan River"
              onClick={onStart}
              className={`pointer-events-auto origin-bottom scale-125 rounded-[10px] transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-safe:active:translate-y-0.5 lg:scale-150 ${box}`}
            >
              <Picture>{picture}</Picture>
            </button>
          ) : (
            <div aria-hidden="true" className={box}>
              <Picture>{picture}</Picture>
            </div>
          )}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute flex items-center justify-center rounded-full font-[850] ${
              i === 0
                ? '-top-5 -left-1.5 size-6 text-[14px] lg:-top-12 lg:-left-7 lg:size-10 lg:text-[22px] border-2 border-ink bg-kids-fill text-kids-on night:border-kids-on'
                : '-top-2 -left-1 size-5 bg-ink text-[12px] text-surface lg:-top-1 lg:left-1 lg:size-[26px] lg:text-[15px]'
            }`}
          >
            {i + 1}
          </span>
          <span
            className={`text-center text-[12px] leading-[15px] font-extrabold text-balance lg:leading-[20px] ${i === 0 ? 'lg:w-[180px] lg:text-[20px] lg:leading-[23px]' : 'lg:w-[150px] lg:text-[17px]'}`}
          >
            {text}
          </span>
        </li>
      ))}
    </ol>
  );
}
