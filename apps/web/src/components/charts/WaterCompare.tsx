import { useId } from 'react';
import { Icon } from '@/src/components/icons';
import CompareSentence from './CompareSentence';

type Props = {
  /** For example "62 min ago" or "Yesterday". */
  earlierLabel: string;
  /** "Now" or "Today". */
  nowLabel: string;
  /** Water levels in metres. */
  earlier: number;
  now: number;
  /** For example "+18.2 cm". */
  changeText: string;
  /** For example "The water rose by 18.2 cm in the last day!". */
  sentence: string;
};

const WIDTH = 320;
const HEIGHT = 140;
const BLOCK = 152;
const TOP = 12;

const number = new Intl.NumberFormat('en-CA', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// Four waves across one block, around the height of the water.
const wave = (x: number, y: number) =>
  `M${x} ${y}q9.5-8 19 0${'t19 0'.repeat(BLOCK / 19 - 1)}`;

export default function WaterCompare({
  earlierLabel,
  nowLabel,
  earlier,
  now,
  changeText,
  sentence,
}: Props) {
  const id = useId();
  // Both blocks start at zero, so their heights can be compared.
  const highest = Math.max(earlier, now);
  const surface = (level: number) =>
    highest > 0
      ? HEIGHT - (Math.max(level, 0) / highest) * (HEIGHT - TOP)
      : HEIGHT;
  const blocks = [
    { label: earlierLabel, level: earlier, x: 0, from: 0.16, to: 0.4 },
    { label: nowLabel, level: now, x: WIDTH - BLOCK, from: 0.4, to: 0.7 },
  ];

  return (
    <div className="flex flex-col gap-3">
      <dl className="grid grid-cols-2 gap-4">
        {blocks.map(({ label, level }) => (
          <div key={label}>
            <dt className="text-kids-small text-ink-2">{label}</dt>
            <dd className="text-kids-compare text-ink tabular-nums">
              {number.format(level)} m
            </dd>
          </div>
        ))}
      </dl>
      <div className="relative">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="block w-full"
          aria-hidden="true"
        >
          {blocks.map(({ label, level, x, from, to }, i) => (
            <g key={label}>
              <linearGradient id={`${id}${i}`} x1="0" x2="0" y1="0" y2="1">
                <stop
                  offset="0"
                  stopColor="var(--color-accent)"
                  stopOpacity={from}
                />
                <stop
                  offset="1"
                  stopColor="var(--color-accent)"
                  stopOpacity={to}
                />
              </linearGradient>
              <path
                d={`${wave(x, surface(level))}V${HEIGHT}H${x}Z`}
                fill={`url(#${id}${i})`}
              />
              <path
                d={wave(x, surface(level))}
                fill="none"
                stroke="var(--color-ink)"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </g>
          ))}
          <path
            d={`M0 ${surface(earlier)}H${WIDTH}`}
            stroke="var(--color-ink)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
        </svg>
        <p className="absolute right-0 bottom-3 flex w-[47.5%] justify-center">
          <span className="flex items-center gap-1 rounded-full bg-surface px-3 py-1 text-kids-button text-ink tabular-nums">
            {now !== earlier && (
              <Icon
                name={now > earlier ? 'explore-up' : 'scroll-down'}
                size={16}
              />
            )}
            {changeText}
          </span>
        </p>
      </div>
      <CompareSentence icon="tape">{sentence}</CompareSentence>
    </div>
  );
}
