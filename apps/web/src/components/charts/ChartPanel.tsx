'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import SegmentedControl from '@/src/components/ui/SegmentedControl';
import type { RangePoint } from '@/src/lib/types';
import ChartShell, { type Metric } from './ChartShell';

export type Period = '24h' | '7d' | '30d';

type Props = {
  metric: Metric;
  onMetricChange: (metric: Metric) => void;
  period: Period;
  onPeriodChange: (period: Period) => void;
  /** Only the points inside the period, oldest first. */
  points: RangePoint[];
  /** The latest value of the selected metric. */
  value: number | null;
  onClose: () => void;
  place: string;
  stationNumber: string;
};

const PERIODS = [
  { value: '24h', label: '24h' },
  { value: '7d', label: '7d' },
  { value: '30d', label: '30d' },
] as const;

const HOUR = 3_600_000;
const UNITS = { level: 'm', discharge: 'm³/s' };
const timeZone = 'America/Vancouver';
const number = new Intl.NumberFormat('en-CA', { maximumFractionDigits: 2 });
const format = (value: number | null) =>
  value === null ? '—' : number.format(value);

const day = (time: number) =>
  new Date(time).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone,
  });
const hour = (time: number) =>
  new Date(time)
    .toLocaleTimeString('en-US', { hour: 'numeric', timeZone })
    .toLowerCase();

const axis = {
  axisLine: false,
  tickLine: false,
  tick: { fontSize: 11, fill: 'var(--color-ink-3)' },
};

type TipProps = {
  active?: boolean;
  payload?: readonly { payload?: { time: number; value: number | null } }[];
  unit: string;
};

function Tip({ active, payload, unit }: TipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className="rounded-sm bg-surface px-3 py-2 text-std-meta text-ink-2 shadow-panel">
      <p className="text-std-body text-ink tabular-nums">
        {format(point.value)} {point.value !== null && unit}
      </p>
      {day(point.time)} · {hour(point.time)} PT
    </div>
  );
}

export default function ChartPanel({
  metric,
  period,
  onPeriodChange,
  points,
  value,
  ...shell
}: Props) {
  const unit = UNITS[metric];
  const data = points.flatMap((point, i) => {
    const time = Date.parse(point.observedAt);
    const before = i > 0 ? Date.parse(points[i - 1].observedAt) : time;
    const here = { time, value: point[metric] };
    // Points are hourly. Break the line where hours are missing.
    return time - before > 2 * HOUR
      ? [{ time: before + HOUR, value: null }, here]
      : [here];
  });
  const end = data.findLast((point) => point.value !== null);

  return (
    <ChartShell metric={metric} {...shell}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-std-chart-value tabular-nums">
          {value === null ? (
            <span className="text-ink-3">—</span>
          ) : (
            <>
              {format(value)}{' '}
              <span className="text-std-meta text-ink-3">{unit}</span>
            </>
          )}
        </p>
        <SegmentedControl
          label="Chart period"
          options={PERIODS}
          value={period}
          onChange={onPeriodChange}
        />
      </div>

      {end ? (
        <ResponsiveContainer width="100%" height={210}>
          <AreaChart
            data={data}
            margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
          >
            <CartesianGrid
              stroke="var(--color-line)"
              strokeDasharray="4 4"
              vertical={false}
            />
            <XAxis
              {...axis}
              dataKey="time"
              type="number"
              scale="time"
              domain={['dataMin', 'dataMax']}
              tickFormatter={period === '24h' ? hour : day}
              minTickGap={40}
            />
            <YAxis
              {...axis}
              width={40}
              domain={['auto', 'auto']}
              tickFormatter={format}
            />
            <Tooltip
              content={<Tip unit={unit} />}
              cursor={{ stroke: 'var(--color-ink-3)', strokeWidth: 1 }}
            />
            <Area
              type="linear"
              dataKey="value"
              stroke="var(--color-accent)"
              strokeWidth={3}
              strokeLinejoin="round"
              fill="var(--color-accent)"
              fillOpacity={0.16}
              activeDot={{ r: 5, fill: 'var(--color-accent)' }}
              isAnimationActive={false}
            />
            <ReferenceDot
              x={end.time}
              y={end.value ?? undefined}
              r={5}
              fill="var(--color-accent)"
              stroke="var(--color-surface)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      ) : (
        <p className="text-std-body text-ink-2">
          No observations in this period.
        </p>
      )}
    </ChartShell>
  );
}
