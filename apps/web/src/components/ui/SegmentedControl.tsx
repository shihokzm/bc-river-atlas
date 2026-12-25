import { useId } from 'react';

// The switch is smaller on a phone, so that it fits beside the river name.
const phoneTrack =
  'max-sm:h-9 max-sm:p-[3px] max-sm:bg-surface max-sm:shadow-panel max-sm:kids:border-0 max-sm:kids:p-[3px] max-sm:kids:shadow-panel';
const phoneOption =
  'max-sm:px-1.5 max-sm:tracking-[-0.02em] max-sm:text-[13px] max-sm:kids:text-[13px]';

type Props<T extends string> = {
  /** Says what the choice is about. Read by screen readers, not shown. */
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /**
   * How the selected option looks in Standard. In Kids it is always yellow.
   * "accent": chart period. "ink": the Standard / Kids switch, on the scene.
   * "outline": the Water level / Flow rate tabs.
   */
  look?: 'accent' | 'ink' | 'outline';
};

const tracks = {
  accent: 'bg-surface-2',
  ink: 'bg-surface/85 kids:bg-surface kids:shadow-kids-box',
  outline: 'bg-surface-2',
};

const selected = {
  accent: 'has-checked:bg-accent has-checked:text-on-accent',
  ink: 'has-checked:bg-ink has-checked:text-surface',
  outline:
    'has-checked:inset-ring-2 has-checked:inset-ring-ink kids:has-checked:inset-ring-0',
};

// Native radio buttons: the browser gives the arrow keys and one tab stop.
export default function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  look = 'accent',
}: Props<T>) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`inline-flex h-11 shrink-0 rounded-full p-1 kids:border-3 kids:border-kids-line kids:p-0 ${tracks[look]} ${look === 'ink' ? phoneTrack : ''}`}
    >
      {options.map((option) => (
        // The ::after makes the area to press as high as the whole control.
        <label
          key={option.value}
          className={`relative flex items-center rounded-full px-4 text-std-button whitespace-nowrap text-ink after:absolute after:inset-x-0 after:-inset-y-1 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent kids:text-kids-button kids:has-checked:bg-kids-fill kids:has-checked:text-kids-on ${selected[look]} ${look === 'ink' ? phoneOption : ''}`}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
