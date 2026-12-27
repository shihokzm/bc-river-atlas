import Image from 'next/image';
import Button from '@/src/components/ui/Button';
import PanelIconButton from '@/src/components/ui/PanelIconButton';
import Pill from '@/src/components/ui/Pill';
import SalmonBook from './SalmonBook';
import type { SpeciesRecord } from '@/src/lib/types';

type Props = {
  /** Kids shows the species as a stamp book. */
  mode: 'standard' | 'kids';
  /** The names of the species the visitor has met. Only Kids shows them. */
  met: string[];
  /** Null when the records could not load. */
  species: SpeciesRecord[] | null;
  /** True while "Try again" is loading. */
  loading: boolean;
  onRetry: () => void;
  /** The name of the selected species, or null. */
  selected: string | null;
  onSelect: (species: string) => void;
  /** When false, only the "Salmon" pill is shown. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const PICTURES = ['chinook', 'chum', 'coho', 'pink', 'sockeye'];
const message = 'text-std-body text-shadow-md kids:text-kids-body';
const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

export default function SpeciesPanel({
  mode,
  met,
  species,
  loading,
  onRetry,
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

  const record = species?.find((s) => s.species === selected);
  return (
    <section
      aria-label="Salmon"
      tabIndex={-1}
      className="flex min-h-0 w-full flex-col gap-4 text-white outline-none sm:w-[380px] sm:max-w-full max-sm:-m-2 max-sm:box-content max-sm:overflow-y-auto max-sm:p-2 short:-m-2 short:box-content short:gap-2 short:overflow-y-auto short:p-2"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="text-shadow-md">
          <h2 className="text-[28px] leading-[34px] short:max-[35rem]:text-[20px] short:max-[35rem]:leading-[24px] font-[750] tracking-[-0.02em] kids:font-[850]">
            {record ? `${record.species} salmon` : 'Salmon'}
          </h2>
          {record && (
            <p className="text-std-body kids:text-kids-body">
              Last recorded{mode === 'kids' && ' here'} in{' '}
              <strong>{record.latestCountedYear ?? '—'}</strong>
            </p>
          )}
        </div>
        <div className="rounded-full bg-white/16">
          <PanelIconButton
            icon="hide-salmon"
            label="Hide salmon"
            aria-expanded
            onClick={() => onOpenChange(false)}
          />
        </div>
      </div>

      {species === null ? (
        loading ? (
          <p role="status" className={message}>
            Loading salmon records…
          </p>
        ) : (
          <div role="alert" className="flex flex-col items-start gap-3">
            <p className={message}>Can&apos;t load the salmon records.</p>
            <Button onClick={onRetry}>Try again</Button>
          </div>
        )
      ) : species.length === 0 ? (
        <p className={message}>
          No salmon species recorded in DFO NuSEDS for this river.
        </p>
      ) : mode === 'kids' ? (
        <SalmonBook
          species={species.map((s) => s.species)}
          selected={selected}
          met={met}
          onSelect={onSelect}
        />
      ) : (
        <ul className="grid grid-cols-5 gap-2">
          {species.map(({ species: name }) => {
            const picture = name.toLowerCase();
            return (
              <li key={name}>
                <button
                  type="button"
                  aria-pressed={name === selected}
                  onClick={() => onSelect(name)}
                  className={`group flex w-full flex-col items-center gap-2 rounded-md text-std-small aria-pressed:font-bold ${focusRing}`}
                >
                  <span className="flex size-15 items-center justify-center rounded-full bg-white/75 ring-kids-on outline-white transition-transform group-aria-pressed:scale-110 group-aria-pressed:bg-white group-aria-pressed:ring-3 group-aria-pressed:outline-2 group-aria-pressed:outline-offset-3 motion-reduce:transition-none max-[374px]:size-13 sm:size-16 short:max-[35rem]:size-11">
                    {PICTURES.includes(picture) && (
                      <Image
                        src={`/salmon/${picture}.svg`}
                        alt=""
                        width={1000}
                        height={350}
                        className="w-[88%]"
                      />
                    )}
                  </span>
                  <span className="text-shadow-md">{name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
