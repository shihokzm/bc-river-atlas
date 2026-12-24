import Image from 'next/image';
import Panel from '@/src/components/ui/Panel';
import PanelIconButton from '@/src/components/ui/PanelIconButton';
import Pill from '@/src/components/ui/Pill';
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
      <Pill
        icon="salmon"
        aria-expanded={false}
        onClick={() => onOpenChange(true)}
      >
        Salmon
      </Pill>
    );
  }

  const record = species.find((s) => s.species === selected);
  return (
    <Panel aria-label="Salmon">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-std-title kids:text-kids-title">
          {record?.species ?? 'Salmon'}
        </h2>
        <PanelIconButton
          icon="hide-salmon"
          label="Hide salmon"
          aria-expanded
          onClick={() => onOpenChange(false)}
        />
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
