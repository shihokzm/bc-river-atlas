import type { SpeciesRecord } from '../lib/types';

export default function SpeciesCard({
  salmon,
}: {
  salmon: SpeciesRecord;
}): React.ReactNode {
  return (
    <div>
      <p>{salmon.species}</p>
      <p>Last counted in NuSEDS: {salmon.latestCountedYear ?? '—'}</p>
      <a href={salmon.sourceUrl} target="_blank" rel="noopener noreferrer">
        {salmon.sourceTitle}
      </a>
    </div>
  );
}
