import type { LatestObservation } from '../lib/types';

export default function LatestCard({
  latest,
}: {
  latest: LatestObservation | null;
}): React.ReactNode {
  return (
    <>
      {latest ? (
        <div>
          <p>Water level: {latest.level ?? '-'} m</p>
          <p>Discharge: {latest.discharge ?? '-'} m³/s</p>
          <p>
            Latest observation:{' '}
            {latest.observedAt ? latest.observedAt : 'No observation'}
          </p>
        </div>
      ) : (
        <p>No observation</p>
      )}
    </>
  );
}
