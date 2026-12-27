import type { SVGProps } from 'react';
import type { IconComponent } from './types';

// From design/icons/River-guide. Inline, so the labels use the page font
// (Figtree in Standard, Nunito in Kids) and the lines follow the text colour.
const diagrams = {
  'flow-rate': (props) => (
    <svg viewBox="0 0 330 96" {...props}>
      <path d="M20 28l34-17 34 17v40L54 85 20 68zM20 28l34 17 34-17M54 45v40" />
      <path
        d="M54 11v39M20 68l34-18 34 18"
        strokeDasharray="3 4"
        strokeWidth="1.1"
      />
      <path d="M27 48q4-3 8 2t9 3m-17 3q4-3 8 2t9 3" strokeWidth="1.5" />
      <g stroke="none">
        <text
          fill="currentColor"
          x="115"
          y="44"
          fontSize="22"
          letterSpacing="-.7"
        >
          1 m³ = 1,000 L
        </text>
        <text fill="currentColor" x="115" y="66" fontWeight={540} fontSize="14">
          One cubic metre of water
        </text>
      </g>
    </svg>
  ),
  'salmon-records': (props) => (
    <svg viewBox="0 0 330 83" {...props}>
      <g transform="translate(6 14)" strokeWidth="1.9">
        <path d="M25 30C47 24 59 10 82 19Q97 23 112 32l-5 5Q96 43 75 45c-20 1-32-7-50-9L5 46l8-13-9-14z" />
        <path d="M52 20l-3-9 8 1 12 5M34 27l-4-5 7 1 4 2M46 40l-6 7 11-5m13 3-6 7 12-7M83 20q10 12-1 24M80 35l-14 5 6-6m29 1h9" />
        <circle fill="currentColor" cx="97" cy="30" r="1.45" stroke="none" />
      </g>
      <g stroke="none">
        <text
          fill="currentColor"
          x="138"
          y="23"
          fontSize="11"
          letterSpacing="1.4"
        >
          EXAMPLE
        </text>
        <text fill="currentColor" x="138" y="46" fontSize="17">
          Sockeye salmon
        </text>
        <text fill="currentColor" x="138" y="66" fontSize="14" fontWeight={550}>
          Last recorded in 2015
        </text>
      </g>
    </svg>
  ),
  'water-level-kids': (props) => (
    <svg viewBox="0 0 330 110" {...props}>
      <path d="M4 33q8-6 16 0t16 0M55 33q8-6 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0" />
      <path
        d="M4 100l17-4 16 3M55 100l33-3 24 4 34-1 19 3 33-1 19-4 36 3 17-2 20 3 16-5 20 2"
        strokeWidth="1.25"
      />
      <path
        d="M122 100q2-9 9-9t11 9M271 99q6-10 12 1M206 99l-4-7m4 7 2-11m-2 11 6-5"
        strokeWidth="1.3"
      />
      <rect x="36" y="8" width="19" height="96" rx="3" />
      <path d="M55 20h-6m6 13H42m13 12h-6m6 12h-9m9 12h-6m6 12H42m13 12h-6" />
      <path d="M55 81h271" strokeDasharray="4 4" strokeWidth="1.2" />
      <path d="M87 36v42m-5-36 5-6 5 6m-10 30 5 6 5-6" />
      <g stroke="none">
        <text fill="currentColor" x="104" y="61" fontSize="15">
          Water level
        </text>
        <text fill="currentColor" x="20" y="85" fontSize="13">
          0
        </text>
        <text fill="currentColor" x="205" y="19" fontSize="13">
          Water surface
        </text>
        <text
          fill="currentColor"
          textAnchor="end"
          x="320"
          y="74"
          fontSize="12.5"
        >
          Zero mark
        </text>
      </g>
    </svg>
  ),
  'water-level': (props) => (
    <svg viewBox="0 0 330 110" {...props}>
      <path d="M4 33q8-6 16 0t16 0M55 33q8-6 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0" />
      <path
        d="M4 100l17-4 16 3M55 100l33-3 24 4 34-1 19 3 33-1 19-4 36 3 17-2 20 3 16-5 20 2"
        strokeWidth="1.25"
      />
      <path
        d="M122 100q2-9 9-9t11 9M271 99q6-10 12 1M206 99l-4-7m4 7 2-11m-2 11 6-5"
        strokeWidth="1.3"
      />
      <rect x="36" y="8" width="19" height="96" rx="3" />
      <path d="M55 20h-6m6 13H42m13 12h-6m6 12h-9m9 12h-6m6 12H42m13 12h-6" />
      <path d="M55 81h271" strokeDasharray="4 4" strokeWidth="1.2" />
      <path d="M87 36v42m-5-36 5-6 5 6m-10 30 5 6 5-6" />
      <g stroke="none">
        <text fill="currentColor" x="104" y="61" fontSize="15">
          Water level
        </text>
        <text fill="currentColor" x="20" y="85" fontSize="13">
          0
        </text>
        <text fill="currentColor" x="205" y="19" fontSize="13">
          Water surface
        </text>
        <text
          fill="currentColor"
          textAnchor="end"
          x="320"
          y="74"
          fontSize="12.5"
        >
          Reference mark
        </text>
      </g>
    </svg>
  ),
} satisfies Record<string, IconComponent>;

export type GuideDiagramName = keyof typeof diagrams;

export const guideDiagramNames = Object.keys(diagrams) as GuideDiagramName[];

type GuideDiagramProps = SVGProps<SVGSVGElement> & { name: GuideDiagramName };

export function GuideDiagram({ name, ...props }: GuideDiagramProps) {
  const Diagram = diagrams[name];
  return (
    <Diagram
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      fontFamily="inherit"
      fontWeight="600"
      {...props}
    />
  );
}
