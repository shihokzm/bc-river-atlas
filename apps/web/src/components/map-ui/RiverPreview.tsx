import type { ReactNode } from 'react';
import { formatReading, formatTime } from '@/src/lib/formatReading';
import { sparkline } from '@/src/lib/sparkline';
import type { LatestObservation, RangePoint } from '@/src/lib/types';

type Props = {
  riverName: string;
  loading: boolean;
  /** Null while loading, and when it could not load. */
  latest: LatestObservation | null;
  points: RangePoint[];
};

const WIDTH = 132;
const HEIGHT = 34;

function Reading({
  label,
  value,
  unit,
}: {
  label: string;
  value: number | null;
  unit: string;
}) {
  return (
    <div>
      <dt className="text-[14px] leading-[18px]">{label}</dt>
      <dd className="mt-1 text-[28px] leading-[32px] font-bold tracking-[-0.02em] tabular-nums">
        {value === null ? (
          <span className="text-ink-3">—</span>
        ) : (
          <>
            {formatReading(value)}{' '}
            <span className="text-[16px] font-medium tracking-normal">
              {unit}
            </span>
          </>
        )}
      </dd>
    </div>
  );
}

function LevelLine({ points }: { points: RangePoint[] }) {
  const line = sparkline(points, WIDTH, HEIGHT);
  if (!line) return null;
  return (
    <figure className="ml-auto">
      <svg
        viewBox={`-2 -5 ${WIDTH + 8} ${HEIGHT + 10}`}
        width={WIDTH + 8}
        height={HEIGHT + 10}
        aria-hidden="true"
        className="fill-none stroke-accent stroke-2"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {line.parts.map((part) => {
          const path = part.map((p) => p.join(' ')).join('L');
          return (
            <g key={part[0][0]}>
              <path
                d={`M${path}V${HEIGHT + 5}H${part[0][0]}Z`}
                className="fill-accent/10 stroke-none"
              />
              <path d={`M${path}`} />
            </g>
          );
        })}
        <circle
          cx={line.end[0]}
          cy={line.end[1]}
          r="4"
          className="fill-accent stroke-none"
        />
      </svg>
      <figcaption className="text-[14px] leading-[18px]">
        Water level · 30 days
      </figcaption>
    </figure>
  );
}

/** Standard: the newest reading of the river name under the pointer. */
export default function RiverPreview({
  riverName,
  loading,
  latest,
  points,
}: Props) {
  let body: ReactNode;
  if (loading) body = <p className="text-std-body">Loading…</p>;
  else if (!latest)
    body = <p className="text-std-body">Could not load the readings.</p>;
  else
    body = (
      <div className="flex items-end gap-6">
        <dl className="flex gap-6 whitespace-nowrap">
          <Reading label="Water level" value={latest.level} unit="m" />
          <Reading label="Flow rate" value={latest.discharge} unit="m³/s" />
        </dl>
        <LevelLine points={points} />
      </div>
    );
  return (
    <section
      aria-label={`${riverName}, latest reading`}
      className="flex w-[370px] motion-safe:animate-appear flex-col gap-3 border-t border-accent/30 pt-4 text-ink"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[19px] leading-[24px] font-bold">{riverName}</h2>
        {latest && (
          <p className="text-[14px] leading-[18px]">
            {formatTime(latest.observedAt)}
          </p>
        )}
      </div>
      {body}
    </section>
  );
}
