import type { SpeciesRecord } from '../types';

export default function SpeciesCard({
  salmon,
}: {
  salmon: SpeciesRecord;
}): React.ReactNode {
  return (
    <>
      {salmon ? (
        <div>
          <p>{salmon.species ? salmon.species : null}</p>
          <p>{salmon.latestCountedYear ?? '-'}</p>
          <p>{salmon.sourceTitle ? salmon.sourceTitle : null}</p>
          <p>{salmon.sourceUrl ? salmon.sourceUrl : null}</p>
          <p>{salmon.note ? salmon.note : null}</p>
        </div>
      ) : (
        <p>No observation</p>
      )}
    </>
  );
}
