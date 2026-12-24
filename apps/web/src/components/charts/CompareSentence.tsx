import { Icon, type KidsIconName } from '@/src/components/icons';

type Props = { icon: KidsIconName; children: string };

/** The one plain sentence under a Kids chart. */
export default function CompareSentence({ icon, children }: Props) {
  return (
    <p className="flex items-center gap-3 text-kids-body text-ink">
      <Icon name={icon} size={48} className="shrink-0" />
      {children}
    </p>
  );
}
