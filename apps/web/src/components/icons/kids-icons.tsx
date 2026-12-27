import type { IconComponent } from './types';

// From design/icons/Kids. "missing" and "steady" are the same drawing in both
// source folders, so each is here once.
export const kidsIcons = {
  basketball: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <g transform="rotate(28 24 24)">
        <circle cx="24" cy="24" r="19" />
        <path d="M24 5v38M5 24h38M10 11c10 7 10 19 0 26M38 11c-10 7-10 19 0 26" />
      </g>
    </svg>
  ),
  'bike-wheel': (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <circle cx="24" cy="24" r="19.7" />
      <circle cx="24" cy="24" r="15.1" strokeWidth="2" />
      <circle cx="24" cy="24" r="3.6" />
      <path
        d="M24 9v11m0 8v11M9 24h11m8 0h11M13.5 13.5l7.6 7.6m5.8 5.8 7.6 7.6M13.5 34.5l7.6-7.6m5.8-5.8 7.6-7.6"
        strokeWidth="1.9"
      />
    </svg>
  ),
  door: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <path d="M5 43h38M10 42V5h28v37M15 42V10h18v32M20 26h2" />
      <rect x="20" y="15" width="8" height="6" rx="1" />
    </svg>
  ),
  'five-dollar-bill': (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <g transform="rotate(-13 24 24)">
        <rect x="3" y="11.5" width="42" height="25" rx="3.5" />
        <path d="M15 18h-5l-.5 5q6-2 6 2.5c0 3-3 4.5-6 2.5M21 13v22M33 30v-4l-6-3 2-1-1-3 3 1 2-4 2 4 3-1-1 3 2 1-6 3" />
      </g>
    </svg>
  ),
  'hockey-net': (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <path d="M4 37V17q0-6 6-6h28q6 0 6 6v20H4ZM5 36l6-8h26l6 8M11 28V12m26 16V12" />
      <path
        d="M11 21l7-9m-6 16 13-16m-5 16 13-16M28 28l9-11M11 17l9 11M15 12l13 16M23 12l13 16M30 12l7 9"
        strokeWidth="1.5"
      />
    </svg>
  ),
  'loonie-edge': (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <ellipse cx="24" cy="20" rx="19" ry="7.2" />
      <path d="M5 20v7c0 9.6 38 9.6 38 0v-7M12 23c6 1.6 18 1.6 24 0" />
    </svg>
  ),
  loonie: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <path d="M24 4l11 3 7 9 1 11-6 10-10 6H16L7 36 4 25l3-11 8-7z" />
      <path d="M17 26c1-4 5-5 8-4v-6c0-4 5-5 7-1l4 2-4 1c-1 5 2 11-6 11H16l-4-3zm-3 8h19" />
    </svg>
  ),
  missing: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <circle cx="24" cy="24" r="18" />
      <path d="M17 18c0-9 14-9 14 0 0 6-7 5-7 10M24 34h.1" />
    </svg>
  ),
  pencil: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <g transform="rotate(42 24 24)">
        <path d="M17 36V7q0-5 5-5h4q5 0 5 5v29l-7 10zM17 9h14m-14 5h14M17 36l3.5-2.5L24 36l3.5-2.5L31 36M24 14v21M22 42h4" />
      </g>
    </svg>
  ),
  puck: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <ellipse cx="24" cy="19" rx="19" ry="8.7" />
      <path d="M5 19v10c0 11.8 38 11.8 38 0V19M10 25v8M15 27v8M20 28v8M25 28v8M30 28v8M35 27v8M40 24v8" />
    </svg>
  ),
  skateboard: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <g transform="rotate(-25 24 24)">
        <path d="M2 16c3 0 4 5 10 5h24c6 0 7-5 10-5M10 21v4h28v-4M14 25v2m20-2v2" />
        <circle cx="14" cy="31" r="4" />
        <circle cx="34" cy="31" r="4" />
      </g>
    </svg>
  ),
  soccer: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <circle cx="24" cy="24" r="19.5" />
      <path
        fill="currentColor"
        stroke="none"
        d="m24 15 8.6 6.3-3.3 10H18.7l-3.3-10zM17.5 6l6.5 4 6.5-4zM43 18l-5 1 3 8zM5 18l5 1-3 8zM12 39l2-4 7 8zM36 39l-2-4-7 8z"
      />
      <path
        d="M24 6v12m-7 4L6 18m25 4 11-4M20 30l-6 9m14-9 6 9"
        strokeWidth="2.2"
      />
    </svg>
  ),
  steady: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <path d="M6 18h36M6 28q4.5-4 9 0t9 0 9 0 9 0M6 36q4.5-4 9 0t9 0 9 0 9 0" />
    </svg>
  ),
  tape: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <path d="M32 24v13H16a13 13 0 1 1 0-26h3a13 13 0 0 1 13 13ZM32 29h12v8H30m7-8v4m7-7v13" />
      <circle cx="17.5" cy="24" r="7.2" />
    </svg>
  ),
  tennis: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <circle cx="24" cy="24" r="19" />
      <path d="M6 19C17 21 22 15 20 6M28 42c-2-10 5-17 14-15" />
    </svg>
  ),
  tiny: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <path d="M24 4C21 10 13 17 13 23a11 11 0 0 0 22 0c0-6-8-13-11-19ZM18 23q0 5 5 6M7 36C-3 44 51 44 41 36" />
    </svg>
  ),
  bath: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <path d="M5 22h38v4H5zM8 26c1 10 4 12 10 12h12c6 0 9-3 10-12M15 38l-2 4m20-4 2 4M9 21V10c0-6 9-6 9 0m-3 1h6" />
      <circle cx="33" cy="9" r="3" />
      <circle cx="27" cy="17" r="2" />
    </svg>
  ),
  bottle: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <rect x="17" y="3" width="14" height="6" rx="2" />
      <path d="M19 9v4c0 4-7 4-7 12v15q0 4 5 4h14q5 0 5-4V25c0-8-7-8-7-12V9M12 24h24M12 37h24M20 29v4M26 29v4h3" />
    </svg>
  ),
  bucket: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <ellipse cx="24" cy="15" rx="18" ry="4.5" />
      <path d="M6 15l5 25q13 6 26 0l5-25M11 17.7C11-2 37-2 37 17.7M16 25l2 11" />
    </svg>
  ),
  dome: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.25" {...props}>
      <path d="M12 36A18 18 0 1 1 36 36ZM6 22h36M24 5l-10 17 10 14 10-14zM6 22l6 14 2-14-4-10 14-7 14 7-4 10 2 14 6-14M10 42h28M18 36v6m12-6v6" />
    </svg>
  ),
  down: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <path d="M24 6v26M13 21l11 11 11-11M5 40q5-4 10 0t10 0 10 0 9 0" />
    </svg>
  ),
  lane: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <path d="M4 37 12 11h24l8 26ZM24 12v25M17 12l-4 25m18-25 4 25" />
      <path d="M10 19h28M7 28h34" strokeDasharray="2 5" strokeWidth="1.8" />
    </svg>
  ),
  milk: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <rect x="11" y="4" width="14" height="6" rx="1.5" />
      <path d="M13 10v4L8 22v18q0 4 4 4h24q4 0 4-4V23c0-6-8-11-17-13M27 16c5 1 8 5 8 9h-7zM9 28h30M9 39h30M22 31l-3 4h5m-1-4v6m5-6v6h3" />
    </svg>
  ),
  plane: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <path d="M6 21l12-2 7-7h6l-2 7h10c6 0 7 6 1 7l-13 1-12 8h-5l7-9-11-2-3-9h4l4 6M32 19l4 6M43 15v15M22 27l11-5M3 40q5-4 10 0t10 0 10 0 10 0" />
    </svg>
  ),
  pool: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <path d="M4 31q5-5 10 0t10 0 10 0 10 0M4 39q5-5 10 0t10 0 10 0 10 0M12 29V10a5 5 0 0 1 10 0M30 28V10a5 5 0 0 1 10 0M12 16h18M12 23h18" />
    </svg>
  ),
  river: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <path d="M4 11h29l-6-6m6 6-6 6M5 25q5-5 10 0t10 0 10 0 9 0M5 36q5-5 10 0t10 0 10 0 9 0" />
    </svg>
  ),
  up: (props) => (
    <svg viewBox="0 0 48 48" strokeWidth="2.6" {...props}>
      <path d="M24 36V8m-11 11L24 8l11 11M5 40q5-4 10 0t10 0 10 0 9 0" />
    </svg>
  ),
} satisfies Record<string, IconComponent>;
