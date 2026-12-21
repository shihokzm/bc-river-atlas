import type { LatestObservation } from '../lib/types';

const number = new Intl.NumberFormat('en-CA', { maximumFractionDigits: 2 });

function formatValue(value: number | null) {
  return value === null ? '—' : number.format(value);
}

function formatTime(value: string) {
  return new Date(value).toLocaleString('en-CA', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/Vancouver',
    timeZoneName: 'short',
  });
}

export default function LatestCard({
  latest,
}: {
  latest: LatestObservation | null;
}): React.ReactNode {
  if (!latest) {
    return (
      <section className="text-[#23483f]">
        <h2 className="font-serif text-xl">Latest observation</h2>
        <p className="mt-2 text-sm">
          No observation available for this station.
        </p>
      </section>
    );
  }

  const tiles = [
    { label: 'Water level', value: formatValue(latest.level), unit: 'm' },
    { label: 'Discharge', value: formatValue(latest.discharge), unit: 'm³/s' },
  ];

  return (
    <section className="text-[#23483f]">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-serif text-xl">Latest observation</h2>
        <span className="text-xs text-[#23483f]/60">
          Station {latest.stationNumber}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-xl bg-[#e4ebdb]/70 px-3 py-2.5">
            <p className="text-xs text-[#23483f]/70">{t.label}</p>
            <p className="mt-0.5 font-serif text-3xl leading-none">
              {t.value}
              {t.value !== '—' && (
                <span className="ml-1 font-sans text-sm text-[#23483f]/70">
                  {t.unit}
                </span>
              )}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-2 text-xs text-[#23483f]/70">
        Observed {formatTime(latest.observedAt)} ·{' '}
        <a
          href={`https://wateroffice.ec.gc.ca/report/real_time_e.html?stn=${latest.stationNumber}`}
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
