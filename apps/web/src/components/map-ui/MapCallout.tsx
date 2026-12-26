/**
 * A note with an arrow to a river label. It sits inside the box of
 * that label. There is no room for it on a phone or in a small window: MapHero says it there.
 */
export default function MapCallout({ hidden }: { hidden: boolean }) {
  return (
    <div
      className={`pointer-events-none absolute bottom-full left-[78%] hidden text-ink transition-opacity duration-200 motion-reduce:transition-none sm:block tight:hidden ${hidden ? 'opacity-0' : ''}`}
    >
      <svg
        viewBox="0 0 58 54"
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="absolute -bottom-0.5 -left-[7px] w-[50px] stroke-ink"
      >
        <path d="M55 3C28 5 11 24 8 52M1 38l7 14 13-10" />
      </svg>
      <p className="absolute bottom-0 left-[48px] -rotate-1 bg-radial-[closest-side] from-wash/90 to-transparent px-3 text-std-title leading-[24px] kids:text-kids-title kids:leading-[24px] whitespace-nowrap [text-shadow:0_0_4px_var(--color-wash),0_0_8px_var(--color-wash),0_0_12px_var(--color-wash)]">
        <span className="pointer-coarse:hidden">Click</span>
        <span className="hidden pointer-coarse:inline">Tap</span> any river name
        <br />
        to start.
      </p>
    </div>
  );
}
