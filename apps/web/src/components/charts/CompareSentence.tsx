import { Icon, type KidsIconName } from '@/src/components/icons';
import type { Comparison } from './kidsText';

type Props = {
  comparison: Comparison;
  /** Above the sentence, for example "15,700 litres per second". */
  heading?: string;
  /** A second line with a small icon, for the change in flow. */
  change?: { icon: KidsIconName; text: string };
};

/** The yellow box under a Kids chart: a picture and one plain sentence. */
export default function CompareSentence({
  comparison,
  heading,
  change,
}: Props) {
  return (
    <div className="flex items-center gap-3 rounded-md bg-kids-fill/24 p-3 text-ink">
      <span className="flex shrink-0 items-center gap-1 text-kids-button">
        <Icon name={comparison.icon} size={48} />
        {comparison.count}
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        {heading && <p className="text-kids-title">{heading}</p>}
        <p className="text-kids-button">{comparison.text}</p>
        {change && (
          <p className="flex items-start gap-1 text-kids-small text-accent">
            <Icon name={change.icon} size={18} className="shrink-0" />
            {change.text}
          </p>
        )}
      </div>
    </div>
  );
}
