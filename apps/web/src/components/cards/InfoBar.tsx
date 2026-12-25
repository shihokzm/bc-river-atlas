import { Icon } from '@/src/components/icons';
import Button from '@/src/components/ui/Button';
import Panel from '@/src/components/ui/Panel';
import SourceLink from '@/src/components/ui/SourceLink';
import type { LatestObservation } from '@/src/lib/types';
import ReadingCells from './ReadingCells';

type Props = {
  latest: LatestObservation;
  /** "30-day trends" in Standard, "Compare" in Kids. */
  onTrendsClick: () => void;
  /** Only when the reading is old, for example "Last reading 3 hours ago". */
  olderText?: string;
};

const number = new Intl.NumberFormat('en-CA', { maximumFractionDigits: 2 });

// "Dec 22 · 10:00 am PT"
function formatTime(value: string) {
  const date = new Date(value);
  const timeZone = 'America/Vancouver';
  const day = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone,
  });
  const time = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone,
  });
  return `${day} · ${time.toLowerCase()} PT`;
}

function missingText({ level, discharge }: LatestObservation) {
  const missing = [
    level === null && 'water level',
    discharge === null && 'flow rate',
  ].filter(Boolean);
  return missing.length > 0 ? `No ${missing.join(' or ')} reading` : null;
}

function Reading({ value, unit }: { value: number | null; unit: string }) {
  return (
    <span className="text-std-metric tabular-nums max-sm:text-[26px] max-sm:leading-[30px] kids:text-kids-metric max-sm:kids:text-[26px] max-sm:kids:leading-[30px]">
      {value === null ? (
        <span className="text-ink-3">—</span>
      ) : (
        <>
          {number.format(value)}{' '}
          <span className="text-std-meta text-ink-3 max-sm:text-[15px] max-sm:text-ink kids:text-kids-meta max-sm:kids:text-[15px]">
            {unit}
          </span>
        </>
      )}
    </span>
  );
}

export default function InfoBar({ latest, onTrendsClick, olderText }: Props) {
  const missing = missingText(latest);
  return (
    <Panel size="reading" aria-label="Latest observation">
      <ReadingCells
        level={<Reading value={latest.level} unit="m" />}
        flow={<Reading value={latest.discharge} unit="m³/s" />}
      />
      {missing && (
        <p className="text-std-body text-ink-2 kids:text-kids-body">
          {missing}
        </p>
      )}
      {olderText && (
        <p className="border-l-3 border-ink pl-2 text-std-body text-ink-2 kids:text-kids-body">
          {olderText}
        </p>
      )}
      <p className="flex items-center gap-1 text-std-meta text-ink-3 max-sm:gap-1.5 max-sm:text-[13px] max-sm:text-ink kids:text-kids-meta max-sm:kids:text-[13px] max-sm:kids:font-bold">
        <Icon name="clock" size={16} />
        Observed {formatTime(latest.observedAt)}
      </p>
      <div className="flex items-center justify-between gap-3 max-sm:border-t max-sm:border-line max-sm:pt-3">
        <Button variant="reading" onClick={onTrendsClick}>
          <Icon name="trend" size={18} className="sm:hidden" />
          <span className="kids:hidden">30-day trends</span>
          <span className="hidden kids:inline">Compare</span>
        </Button>
        <SourceLink stationNumber={latest.stationNumber} />
      </div>
    </Panel>
  );
}
