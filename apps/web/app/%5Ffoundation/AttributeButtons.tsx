'use client';

// Test only: sets the attributes on <html> directly, with no React state.
const button = 'min-h-11 rounded-full border border-line px-4 text-std-button';

export default function AttributeButtons() {
  const root = () => document.documentElement.dataset;
  return (
    <div className="sticky top-0 z-10 flex flex-wrap gap-2 bg-surface py-3">
      <button
        type="button"
        className={`${button} bg-accent text-on-accent night:bg-surface-2 night:text-ink`}
        onClick={() => (root().theme = 'day')}
      >
        Day
      </button>
      <button
        type="button"
        className={`${button} bg-surface-2 text-ink night:bg-accent night:text-on-accent`}
        onClick={() => (root().theme = 'night')}
      >
        Night
      </button>
      <button
        type="button"
        className={`${button} bg-accent text-on-accent kids:bg-surface-2 kids:text-ink`}
        onClick={() => (root().mode = 'standard')}
      >
        Standard
      </button>
      <button
        type="button"
        className={`${button} bg-surface-2 text-ink kids:bg-kids-fill kids:text-kids-on`}
        onClick={() => (root().mode = 'kids')}
      >
        Kids
      </button>
    </div>
  );
}
