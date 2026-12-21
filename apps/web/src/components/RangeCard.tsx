'use client';
import { useState } from 'react';
import type { ObservationRange } from '../lib/types';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

type Metric = 'level' | 'discharge';

const METRICS: Record<Metric, { label: string; unit: string }> = {
  level: { label: 'Water level', unit: 'm' },
  discharge: { label: 'Discharge', unit: 'm³/s' },
};

const INK = '#23483f';
const RIVER = '#197881';

function formatDay(value: string) {
  return new Date(value).toLocaleDateString('en-CA', {
    month: 'short',
    day: 'numeric',
    timeZone: 'America/Vancouver',
  });
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString('en-CA', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/Vancouver',
    timeZoneName: 'short',
  });
}

export default function RangeCard({
  range,
}: {
  range: ObservationRange | null;
}) {
  const [metric, setMetric] = useState<Metric>('level');

  if (!range) {
    return null;
  }

  const { label, unit } = METRICS[metric];

  return (
    <section className="text-[#23483f]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl">River trends · 30 days</h2>

        <div
          role="group"
          aria-label="Measurement"
          className="flex rounded-full bg-[#e4ebdb] p-1"
        >
          {(Object.keys(METRICS) as Metric[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setMetric(key)}
              aria-pressed={metric === key}
              className={`min-h-8 rounded-full px-3 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#cf6748] ${
                metric === key
                  ? 'bg-[#23483f] text-[#fffbea]'
                  : 'text-[#23483f] hover:bg-[#23483f]/10'
              }`}
            >
              {METRICS[key].label}
            </button>
          ))}
        </div>
      </div>

      {range.points.length === 0 ? (
        <p className="mt-4 text-sm">No observations in this period.</p>
      ) : (
        <div className="mt-3">
          <ResponsiveContainer width="100%" height={210}>
            <LineChart
              data={range.points}
              margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
            >
              <CartesianGrid stroke="#23483f1a" vertical={false} />
              <XAxis
                dataKey="observedAt"
                tickFormatter={formatDay}
                minTickGap={40}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#23483fb3' }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                width={44}
                tick={{ fontSize: 11, fill: '#23483fb3' }}
                domain={['auto', 'auto']}
              />
              <Tooltip
                labelFormatter={(value) => formatDateTime(String(value))}
                formatter={(value) =>
                  value == null ? ['—', label] : [`${value} ${unit}`, label]
                }
                contentStyle={{
                  background: '#fffbea',
                  border: 'none',
                  borderRadius: 12,
                  boxShadow: '0 4px 14px #1f3d3530',
                  color: INK,
                  fontSize: 12,
                }}
                cursor={{ stroke: '#cf6748', strokeWidth: 1 }}
              />
              <Line
                type="monotone"
                dataKey={metric}
                stroke={RIVER}
                strokeWidth={2}
                dot={false}
                activeDot={{
                  r: 4,
                  fill: '#cf6748',
                  stroke: '#fffbea',
                  strokeWidth: 2,
                }}
                connectNulls={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <p className="mt-2 text-xs text-[#23483f]/70">
        {label} ({unit}). Hourly values: the last observation in each hour. Gaps
        are missing observations.{' '}
        <a
          href={`https://wateroffice.ec.gc.ca/report/real_time_e.html?stn=${range.stationNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-[#23483f]/30 underline-offset-2 hover:decoration-[#cf6748]"
        >
          Data Source: Environment and Climate Change Canada
        </a>
      </p>
    </section>
  );
}
