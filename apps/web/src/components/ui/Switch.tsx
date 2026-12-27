type Props = {
  /** Shown beside the switch. */
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

/** An on/off switch on the scene. The label is part of the area to press. */
export default function Switch({ label, checked, onChange }: Props) {
  return (
    // 36px high on a phone. The ::after makes it 44px to press.
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group relative inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-surface/85 pr-2 pl-4 text-std-button whitespace-nowrap text-ink after:absolute after:-inset-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent kids:border-3 kids:border-kids-line kids:bg-surface kids:pr-[5px] kids:pl-[13px] kids:text-kids-button kids:shadow-kids-box max-sm:h-9 max-sm:gap-[5px] max-sm:bg-surface max-sm:pr-[6px] max-sm:pl-[9px] max-sm:text-[13px] max-sm:tracking-[-0.02em] max-sm:shadow-panel max-sm:kids:border-0 max-sm:kids:pr-[6px] max-sm:kids:pl-[9px] max-sm:kids:text-[13px] max-[23.375rem]:text-[12px] max-[23.375rem]:kids:text-[12px] max-sm:kids:shadow-panel"
    >
      {label}
      <span
        aria-hidden="true"
        className="flex h-7 w-12 rounded-full bg-ink-3 p-[3px] transition-colors group-aria-checked:bg-kids-fill motion-reduce:transition-none max-sm:h-[18px] max-sm:w-7 max-sm:p-0.5"
      >
        <span className="aspect-square h-full rounded-full bg-surface transition-transform group-aria-checked:translate-x-5 group-aria-checked:bg-kids-on motion-reduce:transition-none max-sm:group-aria-checked:translate-x-2.5" />
      </span>
    </button>
  );
}
