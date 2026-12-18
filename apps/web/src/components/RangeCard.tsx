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

const COLOR = '#1f5f66';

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
    <section
      style={{
        maxWidth: 520,
        padding: 16,
        borderRadius: 16,
        background: '#f4f8f6',
        color: '#16353a',
      }}
    >
      <h2 style={{ margin: 0, fontSize: 16 }}>River trends · 30 days</h2>

      <div style={{ display: 'flex', gap: 8, margin: '12px 0' }}>
        {(Object.keys(METRICS) as Metric[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setMetric(key)}
            aria-pressed={metric === key}
            style={{
              padding: '4px 12px',
              borderRadius: 999,
              border: `1px solid ${COLOR}`,
              background: metric === key ? COLOR : 'transparent',
              color: metric === key ? '#fff' : COLOR,
              cursor: 'pointer',
            }}
          >
            {METRICS[key].label}
          </button>
        ))}
      </div>

      {range.points.length === 0 ? (
        <p>No observations in this period.</p>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart
            data={range.points}
            margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
          >
            <CartesianGrid stroke="#dbe5e2" vertical={false} />
            <XAxis
              dataKey="observedAt"
              tickFormatter={formatDay}
              minTickGap={40}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: '#5b7377' }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={44}
              tick={{ fontSize: 11, fill: '#5b7377' }}
              domain={['auto', 'auto']}
            />
            <Tooltip
              labelFormatter={(value) => formatDateTime(String(value))}
              formatter={(value) =>
                value == null ? ['—', label] : [`${value} ${unit}`, label]
              }
            />
            <Line
              type="monotone"
              dataKey={metric}
              stroke={COLOR}
              strokeWidth={1.5}
              dot={false}
              connectNulls={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      )}

      <p style={{ fontSize: 11, color: '#5b7377', margin: '8px 0 0' }}>
        {label} ({unit}). Hourly values: the last observation in each hour. Gaps
        are missing observations.
        <br />
        <a
          href={`https://wateroffice.ec.gc.ca/report/real_time_e.html?stn=${range.stationNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: COLOR }}
        >
          Source: ECCC · real-time hydrometric data
        </a>
      </p>
    </section>
  );
}
