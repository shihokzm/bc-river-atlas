import Pill from '@/src/components/ui/Pill';
import styles from './SceneControls.module.css';

type Props = {
  underwater: boolean;
  onBackToSurface: () => void;
};

/** An arrow that dips into the water. On a phone it points up, like the swipe. */
function DiveIcon() {
  return (
    <svg
      viewBox="0 0 36 36"
      width={36}
      height={36}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g className={styles.arrow}>
        <path className="sm:hidden" d="M18 18V3m-6 6 6-6 6 6" />
        <path className="hidden sm:inline" d="M18 3v15m-6-6 6 6 6-6" />
      </g>
      <path d="M2.5 25q4-4.5 7.75-1.2t7.75 0 7.75 0 7.75-.8" />
      <path opacity={0.65} d="M5.5 31q3.2-3 6.25-.8t6.25 0 6.25 0 6.25-.4" />
    </svg>
  );
}

/** The scroll hint above water, and the way back under water. The dark fade behind the hint is part of RiverScene. */
export default function SceneControls({ underwater, onBackToSurface }: Props) {
  if (underwater) {
    return (
      <Pill icon="back-to-surface" onClick={onBackToSurface}>
        Back to surface
      </Pill>
    );
  }
  return (
    <div className="flex flex-col-reverse items-center gap-1.5 px-4 text-center text-white sm:flex-col sm:gap-2.5">
      <p className="text-[16px] leading-[22px] font-[650] text-shadow-md sm:text-[20px] sm:leading-[26px] kids:font-[800]">
        <span className="sm:hidden">Swipe up</span>
        <span className="hidden sm:inline">Scroll down</span>{' '}
        <span className="kids:hidden">to explore underwater</span>
        <span className="hidden kids:inline">to meet the salmon!</span>
      </p>
      <DiveIcon />
    </div>
  );
}
