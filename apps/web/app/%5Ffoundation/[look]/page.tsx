// TEMPORARY. One theme and mode, shown in the frames on /_foundation.
import { Suspense } from 'react';
import Samples from './Samples';

export function generateStaticParams() {
  return ['day-standard', 'day-kids', 'night-standard', 'night-kids'].map(
    (look) => ({ look }),
  );
}

type Props = { params: Promise<{ look: string }> };

async function Look({ params }: Props) {
  const [theme, mode] = (await params).look.split('-');
  return (
    <Samples
      theme={theme === 'night' ? 'night' : 'day'}
      mode={mode === 'kids' ? 'kids' : 'standard'}
    />
  );
}

export default function LookPage({ params }: Props) {
  return (
    <Suspense>
      <Look params={params} />
    </Suspense>
  );
}
