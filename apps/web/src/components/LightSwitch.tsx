'use client';

import { useEffect, useRef, useState } from 'react';

export type Light = 'day' | 'dawn' | 'night';
export type LightMode = 'auto' | Light;

/** Illustrative only: chooses a look from the hour in Vancouver, not from sunrise data. */
export function lightForNow(): Light {
  const hour = Number(
    new Intl.DateTimeFormat('en-CA', {
      hour: 'numeric',
      hourCycle: 'h23',
      timeZone: 'America/Vancouver',
    }).format(new Date()),
  );
  if (hour >= 8 && hour < 17) return 'day';
  if ((hour >= 6 && hour < 8) || (hour >= 17 && hour < 20)) return 'dawn';
  return 'night';
}

/* Small line icons drawn in the current text colour. */
const ICONS: Record<LightMode, React.ReactNode> = {
  auto: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  day: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
    </>
  ),
  dawn: (
    <>
      <path d="M7 17a5 5 0 0 1 10 0" />
      <path d="M3 17h18M5 21h14M12 5v3M5.6 9.6l1.8 1.8M18.4 9.6l-1.8 1.8" />
    </>
  ),
  night: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />,
};

const MODES: { id: LightMode; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'day', label: 'Day' },
  { id: 'dawn', label: 'Dawn' },
  { id: 'night', label: 'Night' },
];

function Icon({
  mode,
  className = '',
}: {
  mode: LightMode;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`h-5 w-5 shrink-0 ${className}`}
    >
      {ICONS[mode]}
    </svg>
  );
}

export default function LightSwitch({
  mode,
  onChange,
}: {
  mode: LightMode;
  onChange: (mode: LightMode) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const current = MODES.find((m) => m.id === mode) ?? MODES[0];

  // Close when clicking outside or pressing Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="fixed right-4 top-4 z-20 flex flex-col items-end gap-2 sm:right-6 sm:top-6"
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Lighting: ${current.label}`}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-11 items-center gap-2 rounded-full bg-[#fffbea]/95 py-2 pl-3 pr-3.5 text-[#23483f] shadow-[0_2px_10px_#27473b30] ring-1 ring-[#23483f]/10 backdrop-blur transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#cf6748]"
      >
        <Icon mode={mode} className="text-[#cf6748]" />
        <span className="font-serif text-[15px]">{current.label}</span>
        <svg
          viewBox="0 0 12 12"
          aria-hidden="true"
          className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`}
        >
          <path
            d="M2.5 4.5 6 8l3.5-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {open && (
        <div
          role="group"
          aria-label="Choose lighting"
          className="w-44 overflow-hidden rounded-2xl bg-[#fffbea] p-1.5 text-[#23483f] shadow-[0_8px_28px_#1f3d3540] ring-1 ring-[#23483f]/10"
        >
          {MODES.map((m) => {
            const active = m.id === mode;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onChange(m.id);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#cf6748] ${
                  active ? 'bg-[#cf6748]/12' : 'hover:bg-[#23483f]/6'
                }`}
              >
                <span
                  className={`grid h-9 w-9 place-items-center rounded-full ${
                    active
                      ? 'bg-[#cf6748] text-[#fffbea]'
                      : 'bg-[#e4ebdb] text-[#23483f]'
                  }`}
                >
                  <Icon mode={m.id} />
                </span>
                <span className="font-serif text-[15px]">{m.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
