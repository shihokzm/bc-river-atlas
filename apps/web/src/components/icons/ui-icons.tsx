import type { IconComponent } from './types';

// From design/icons/UI. Names are the file names.
export const uiIcons = {
  'arrow-right': (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  ),
  'back-to-surface': (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <path d="M12 16V3M6 9l6-6 6 6M2 19q2-3 5 0t5 0 5 0 5 0" />
    </svg>
  ),
  calendar: (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <path d="M6 3v4m12-4v4M3 10h18M3 5h18v16H3zm5 10h8" />
    </svg>
  ),
  // Not in design/icons. Drawn to match river-chevron, for a selected RiverLabel.
  check: (props) => (
    <svg viewBox="0 0 18 18" strokeWidth="2.15" {...props}>
      <path d="M3.5 9.5l3.5 3.5 7.5-8" />
    </svg>
  ),
  'chevron-down': (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="2" {...props}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  ),
  'chevron-left': (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="2.3" {...props}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  ),
  'chevron-next': (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="2" {...props}>
      <g transform="rotate(-90 12 12)">
        <path d="M6 9l6 6 6-6" />
      </g>
    </svg>
  ),
  'chevron-right': (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  ),
  'chevron-up': (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="2" {...props}>
      <g transform="rotate(180 12 12)">
        <path d="M6 9l6 6 6-6" />
      </g>
    </svg>
  ),
  clock: (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <path d="M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2" />
    </svg>
  ),
  close: (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  ),
  'explore-up': (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <g transform="rotate(-90 12 12)">
        <path d="M3 12h17m-7-7 7 7-7 7" />
      </g>
    </svg>
  ),
  'external-link': (props) => (
    <svg viewBox="0 0 16 16" strokeWidth="1.6" {...props}>
      <path d="M3 13 13 3H4m9 0v9" />
    </svg>
  ),
  'flow-rate': (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.95" {...props}>
      <path d="M2 7q3-3 7 0t7 0q3-2.4 6 0M2 12.5q3-3 7 0t7 0q3-2.4 6 0M2 18q3-3 7 0t7 0q3-2.4 6 0" />
    </svg>
  ),
  'hide-salmon': (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <g transform="rotate(90 12 12)">
        <path d="m9 5 7 7-7 7" />
      </g>
    </svg>
  ),
  info: (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 11v5m0-9v.6" strokeWidth="2.4" />
    </svg>
  ),
  loading: (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <path d="M21 12a9 9 0 1 1-9-9m4 .9 1.2.7m2.4 2.6.6 1.2" />
    </svg>
  ),
  location: (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0z M14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0" />
    </svg>
  ),
  moon: (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <path d="M21 14.1A9.25 9.25 0 0 1 9.9 3a9.25 9.25 0 1 0 11.1 11.1Z" />
    </svg>
  ),
  offline: (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <path d="M3 3l18 18M3 9a14 14 0 0 1 2-1.3M9 6.2A14 14 0 0 1 22 9M5 13a10 10 0 0 1 4-2m5.5 0a10 10 0 0 1 4.5 2M8.5 16a5 5 0 0 1 5.4-.85M12 19h.1" />
    </svg>
  ),
  retry: (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <path d="M20 11a8 8 0 1 0-1.6 6M20 5v6h-6" />
    </svg>
  ),
  'river-chevron': (props) => (
    <svg viewBox="0 0 18 18" strokeWidth="2.15" {...props}>
      <path d="M6 4l5 5-5 5" />
    </svg>
  ),
  salmon: (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <path d="M2 12q7-9 16-2l4-3v10l-4-3Q9 21 2 12Zm7-3q3 3 0 6m-2-3h.2" />
    </svg>
  ),
  'scroll-down': (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="2" {...props}>
      <path d="M12 3v17m-6-6 6 6 6-6" />
    </svg>
  ),
  sources: (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <path d="M12 6q-4-3-10-1v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14" />
    </svg>
  ),
  sparkle: (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="2" {...props}>
      <path d="M10 4.5l2.2 5.8L18 12.5l-5.8 2.2L10 20.5l-2.2-5.8L2 12.5l5.8-2.2zM19 2.5v5m-2.5-2.5h5" />
    </svg>
  ),
  sun: (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.1 4.1l2 2m11.8 11.8 2 2M4.1 19.9l2-2M17.9 6.1l2-2" />
    </svg>
  ),
  'swipe-up': (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="2" {...props}>
      <g transform="rotate(180 12 12)">
        <path d="M12 3v17m-6-6 6 6 6-6" />
      </g>
    </svg>
  ),
  trend: (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.85" {...props}>
      <path d="M3 17l6-7 4 3 8-8m-6 0h6v6" />
    </svg>
  ),
  'water-level': (props) => (
    <svg viewBox="0 0 24 24" strokeWidth="1.95" {...props}>
      <path d="M12 2C10.5 4.4 5 11 5 15a7 7 0 0 0 14 0c0-4-5.5-10.6-7-13zM8.7 15a3.6 3.6 0 0 0 2.4 3.4" />
    </svg>
  ),
} satisfies Record<string, IconComponent>;
