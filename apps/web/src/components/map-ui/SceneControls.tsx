import { Icon } from '@/src/components/icons';
import Pill from '@/src/components/ui/Pill';

type Props = {
  underwater: boolean;
  onBackToSurface: () => void;
};

/** The scroll hint above water, on a soft band as wide as its parent, and the way back under water. */
export default function SceneControls({ underwater, onBackToSurface }: Props) {
  if (underwater) {
    return (
      <Pill icon="back-to-surface" onClick={onBackToSurface}>
        Back to surface
      </Pill>
    );
  }
  return (
    <p className="flex items-center justify-center gap-2 bg-linear-to-t from-transparent via-wash/80 to-transparent px-4 py-8 text-std-body text-ink kids:text-kids-body">
      <span className="sm:hidden">Swipe up</span>
      <span className="hidden sm:inline kids:sm:hidden">
        Scroll down to explore underwater
      </span>
      <span className="hidden kids:sm:inline">
        Scroll down to meet the salmon!
      </span>
      <Icon name="swipe-up" className="sm:hidden" />
      <Icon name="scroll-down" className="hidden sm:block" />
    </p>
  );
}
