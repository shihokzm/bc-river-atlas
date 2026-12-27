import Pill from '@/src/components/ui/Pill';
import styles from './SceneControls.module.css';

type Props = {
  underwater: boolean;
  onDive: () => void;
  onBackToSurface: () => void;
};

/** An arrow that dips into the water. For a finger it points up, like the swipe. */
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
      className="short:max-[30rem]:hidden"
    >
      <g className={styles.arrow}>
        <path
          className="hidden pointer-coarse:inline"
          d="M18 18V3m-6 6 6-6 6 6"
        />
        <path className="pointer-coarse:hidden" d="M18 3v15m-6-6 6 6 6-6" />
      </g>
      <path d="M2.5 25q4-4.5 7.75-1.2t7.75 0 7.75 0 7.75-.8" />
      <path opacity={0.65} d="M5.5 31q3.2-3 6.25-.8t6.25 0 6.25 0 6.25-.4" />
    </svg>
  );
}

/** The scroll hint above water, which is also a button that goes there, and the way back under water. The dark fade behind the hint is part of RiverScene. */
export default function SceneControls({
  underwater,
  onDive,
  onBackToSurface,
}: Props) {
  if (underwater) {
    return (
      <Pill icon="back-to-surface" onClick={onBackToSurface}>
        Back to surface
      </Pill>
    );
  }
  return (
    <button
      type="button"
      data-dive
      onClick={onDive}
      className="pointer-events-auto flex flex-col items-center gap-1.5 rounded-md px-4 text-center text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:gap-2.5 pointer-coarse:flex-col-reverse"
    >
      <span className="text-[16px] leading-[22px] font-[650] text-shadow-md sm:text-[20px] sm:leading-[26px] kids:font-[800]">
        <span className="hidden pointer-coarse:inline">Swipe up</span>
        <span className="pointer-coarse:hidden">Scroll down</span>{' '}
        <span className="kids:hidden">to explore underwater</span>
        <span className="hidden kids:inline">to meet the salmon!</span>
      </span>
      <DiveIcon />
    </button>
  );
}
