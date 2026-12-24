import Image from 'next/image';
import { Icon } from '@/src/components/icons';
import Panel from '@/src/components/ui/Panel';
import type { SpeciesRecord } from '@/src/lib/types';

type Props = {
  species: SpeciesRecord[];
  /** The name of the selected species, or null. */
  selected: string | null;
  onSelect: (species: string) => void;
  /** When false, only the "Salmon" pill is shown. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const PICTURES = ['chinook', 'chum', 'coho', 'pink', 'sockeye'];
const CREDIT = 'Salmon counts: Fisheries and Oceans Canada.';
const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export default function SpeciesPanel({
  species,
  selected,
  onSelect,
  open,
  onOpenChange,
}: Props) {
  if (!open) {
    return (
      <button
        type="button"
        aria-expanded={false}
        onClick={() => onOpenChange(true)}
        className={`inline-flex h-12 items-center gap-1 rounded-full bg-surface px-4 text-std-button text-ink shadow-panel kids:border-3 kids:border-kids-line kids:text-kids-button kids:shadow-kids-box ${focusRing}`}
      >
        <Icon name="salmon" />
        Salmon
      </button>
    );
  }

  const record = species.find((s) => s.species === selected);
  return (
    <Panel aria-label="Salmon">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-std-title kids:text-kids-title">
          {record?.species ?? 'Salmon'}
        </h2>
        <button
          type="button"
          aria-label="Hide salmon"
          aria-expanded
          onClick={() => onOpenChange(false)}
          className={`flex size-11 shrink-0 items-center justify-center rounded-full ${focusRing}`}
        >
          <Icon name="hide-salmon" />
        </button>
      </div>

      {species.length === 0 ? (
        <p className="text-std-body text-ink-2 kids:text-kids-body">
          No salmon species recorded in DFO NuSEDS for this river.
        </p>
      ) : (
        <ul className="grid grid-cols-5 gap-2">
          {species.map(({ species: name }) => {
            const picture = name.toLowerCase();
            return (
              <li key={name}>
                <button
                  type="button"
                  aria-label={name}
                  aria-pressed={name === selected}
                  onClick={() => onSelect(name)}
                  className={`flex h-11 w-full items-center justify-center overflow-hidden rounded-sm bg-surface-2 p-1 text-std-axis inset-ring-ink aria-pressed:inset-ring-2 kids:inset-ring-kids-line kids:aria-pressed:inset-ring-3 ${focusRing}`}
                >
                  {PICTURES.includes(picture) ? (
                    <Image
                      src={`/salmon/${picture}.svg`}
                      alt=""
                      width={1000}
                      height={350}
                    />
                  ) : (
                    name
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {record && (
        <p className="text-std-body text-ink-2 kids:text-kids-body">
          Last recorded in {record.latestCountedYear ?? '—'}
        </p>
      )}
      <p className="text-std-meta text-ink-3 kids:text-kids-meta">
        {record ? (
          <a
            href={record.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`underline ${focusRing}`}
          >
            {CREDIT}
          </a>
        ) : (
          CREDIT
        )}
      </p>
    </Panel>
  );
}
