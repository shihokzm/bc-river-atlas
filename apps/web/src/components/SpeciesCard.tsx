import type { SpeciesRecord } from '@/src/lib/types';

export default function SpeciesCard({
  salmon,
  selected,
  onSelect,
}: {
  salmon: SpeciesRecord;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <div
      className={`rounded-xl border p-3 transition-colors ${
        selected
          ? 'border-[#cf6748] bg-[#cf6748]/10'
          : 'border-[#254d41]/15 bg-white/60'
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className="flex w-full items-center justify-between text-left text-base font-semibold"
      >
        {salmon.species}
        <span className="text-xs font-normal text-[#254d41]/70">
          {selected ? 'Hide fish' : 'Show fish'}
        </span>
      </button>
      <p className="mt-1 text-sm">
        Last counted in NuSEDS: {salmon.latestCountedYear ?? '—'}
      </p>
      <a
        href={salmon.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 inline-block text-xs underline"
      >
        {salmon.sourceTitle}
      </a>
    </div>
  );
}
