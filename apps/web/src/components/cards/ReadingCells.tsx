import type { ReactNode } from 'react';
import { Icon } from '@/src/components/icons';

type Props = {
  level: ReactNode;
  flow: ReactNode;
};

/** Water level and Flow rate side by side, with a hairline between them. */
export default function ReadingCells({ level, flow }: Props) {
  const cells = [
    { icon: 'water-level', label: 'Water level', content: level },
    { icon: 'flow-rate', label: 'Flow rate', content: flow },
  ] as const;
  return (
    <dl className="grid grid-cols-2 divide-x divide-line">
      {cells.map(({ icon, label, content }) => (
        <div key={label} className="flex flex-col gap-1 first:pr-3 last:pl-3">
          <dt className="flex items-center gap-1 text-std-small text-ink-2 kids:text-kids-small">
            <Icon name={icon} />
            {label}
          </dt>
          <dd>{content}</dd>
        </div>
      ))}
    </dl>
  );
}
