import Image from 'next/image';
import { Icon } from '@/src/components/icons';
import styles from './SalmonBook.module.css';
import { salmonBookText } from './salmonBookText';

type Props = {
  /** The names of the species recorded in this river. */
  species: string[];
  selected: string | null;
  /** The names of the species that already have a stamp. */
  met: string[];
  onSelect: (species: string) => void;
};

const PICTURES = ['chinook', 'chum', 'coho', 'pink', 'sockeye'];
// Every stamp is put on by hand.
const TILTS = ['-rotate-5', 'rotate-4', '-rotate-4', 'rotate-3', '-rotate-5'];

function Fish({ name }: { name: string }) {
  const picture = name.toLowerCase();
  if (!PICTURES.includes(picture)) return null;
  return (
    <Image
      src={`/salmon/${picture}.svg`}
      alt=""
      width={1000}
      height={350}
      className="w-[88%]"
    />
  );
}

const size = 'size-14 max-[374px]:size-12';

function Stamp({ name, selected }: { name: string; selected: boolean }) {
  return (
    <span
      className={`${styles.stamp} ${size} flex items-center justify-center p-[5px] ${
        selected
          ? 'bg-surface'
          : 'bg-[color-mix(in_srgb,var(--color-accent)_24%,var(--color-surface))]'
      }`}
    >
      <span className="flex size-full items-center justify-center rounded-[3px] border border-ink-3/60">
        <Fish name={name} />
      </span>
    </span>
  );
}

/** Kids: a book with one stamp for every kind of salmon the visitor has met. */
export default function SalmonBook({
  species,
  selected,
  met,
  onSelect,
}: Props) {
  const stamps = species.filter((name) => met.includes(name)).length;
  const complete = stamps === species.length;
  return (
    <div className="flex flex-col gap-3 rounded-panel bg-surface px-3 pt-4 pb-4 text-ink short:gap-2 short:py-2 shadow-panel">
      <div className="flex items-center justify-between gap-2 px-1">
        <h3 className="flex items-center gap-2 text-kids-title whitespace-nowrap max-[374px]:gap-1.5 max-[374px]:text-[15px]">
          <Icon name="sources" size={20} />
          My salmon book
        </h3>
        <p className="text-kids-small font-bold whitespace-nowrap text-ink-2">
          <strong className="font-[850] text-ink">{stamps}</strong> of{' '}
          {species.length} {species.length === 1 ? 'stamp' : 'stamps'}
        </p>
      </div>

      <ul className="flex justify-center border-b border-line pt-1 pb-3 short:pb-2">
        {species.map((name, i) => {
          const isMet = met.includes(name);
          const isSelected = name === selected;
          return (
            <li key={name} className="w-1/5">
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelect(name)}
                className="flex w-full flex-col items-center gap-2 rounded-md text-kids-small font-bold aria-pressed:font-[850] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {isMet ? (
                  <span className={`relative ${styles.press}`}>
                    <span
                      className={`block ${
                        isSelected
                          ? '-m-[3px] rounded-[9px] bg-ink p-[3px]'
                          : TILTS[i % TILTS.length]
                      }`}
                    >
                      <Stamp name={name} selected={isSelected} />
                    </span>
                    <span className="absolute -top-1.5 -right-1.5 flex size-[19px] items-center justify-center rounded-full border-2 border-surface bg-ink text-surface">
                      <Icon name="check" size={11} strokeWidth={3} />
                    </span>
                  </span>
                ) : (
                  <span
                    className={`${size} flex items-center justify-center rounded-md border border-dashed border-ink-3 bg-surface-2`}
                  >
                    <Fish name={name} />
                  </span>
                )}
                <span>
                  {name}
                  {isMet && <span className="sr-only">, stamp collected</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <p
        role="status"
        className="flex items-center justify-center gap-2 text-center text-kids-body font-bold"
      >
        {complete && <Icon name="sparkle" size={20} />}
        {salmonBookText(stamps, species.length)}
      </p>
    </div>
  );
}
