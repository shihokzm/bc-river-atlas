'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import SourcesPanel from '@/src/components/dialogs/SourcesPanel';
import MapCallout from '@/src/components/map-ui/MapCallout';
import RiverLabel from '@/src/components/map-ui/RiverLabel';
import Dialog from '@/src/components/ui/Dialog';
import { AUTHOR } from '@/src/lib/author';
import { addWaves, atlasStyle, PALETTES, pigment } from './atlasStyle';
import {
  ATLAS_FILES,
  AREAS,
  maxBounds,
  overviewCamera,
  RIVERS,
  TOWNS,
} from './atlasData';
import type { AtlasMapProps, Palette } from './types';
import styles from './AtlasMap.module.css';

const CREDITS = [
  ['© OpenStreetMap contributors', 'https://www.openstreetmap.org/copyright'],
  ['OpenFreeMap', 'https://openfreemap.org/'],
  ['OpenMapTiles', 'https://openmaptiles.org/'],
  ['Mapzen', 'https://registry.opendata.aws/terrain-tiles/'],
] as const;

// Everything that is drawn in HTML at a place on the map.
const OVERLAYS = [...AREAS, ...TOWNS];

const labelSides = {
  above:
    'bottom-7 short:bottom-5 left-0 -translate-x-1/2 before:top-full before:left-1/2',
  below: 'top-7 left-0 -translate-x-1/2 before:bottom-full before:left-1/2',
  left: 'right-7 top-0 -translate-y-1/2 before:top-1/2 before:left-full',
  right: 'left-7 top-0 -translate-y-1/2 before:top-1/2 before:right-full',
};
const lineSizes = {
  above: 'before:h-3 short:before:h-1.5 before:w-px',
  below: 'before:h-3 before:w-px',
  left: 'before:h-px before:w-3',
  right: 'before:h-px before:w-3',
};

/** Visual-only map. The parent owns the light and what happens after a river is chosen. */
export function AtlasMap({
  light,
  activeRiver = null,
  onSelectRiver,
  onPreviewRiver,
  onProblem,
}: AtlasMapProps) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const labelEls = useRef<(HTMLElement | null)[]>([]);
  const markerEls = useRef<(HTMLDivElement | null)[]>([]);
  const latest = useRef({ onSelectRiver, onProblem });
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const currentLight = useRef(light);
  const p = PALETTES[light];

  useEffect(() => {
    latest.current = { onSelectRiver, onProblem };
  });

  // Create the map once. Light changes restyle it below.
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    const problem = !token
      ? 'Map unavailable: NEXT_PUBLIC_MAPBOX_TOKEN is not set.'
      : !mapboxgl.supported()
        ? 'Map unavailable: WebGL is turned off in this browser.'
        : null;
    if (problem) {
      latest.current.onProblem?.(problem);
      return;
    }
    let disposed = false;
    let map: mapboxgl.Map | null = null;
    // Day can turn into night while the images load. Then paint them again.
    type Painted = { start: Palette; land: string; coast: string };
    const paint = async (): Promise<Painted> => {
      const painted = currentLight.current;
      const start = PALETTES[painted];
      const [land, coast] = await Promise.all([
        pigment(ATLAS_FILES.relief, start, false),
        pigment(ATLAS_FILES.tide, start, true),
      ]);
      return painted === currentLight.current || disposed
        ? { start, land, coast }
        : paint();
    };
    paint()
      .then(({ start, land, coast }) => {
        if (disposed) return;
        map = new mapboxgl.Map({
          container: el,
          accessToken: token,
          style: atlasStyle(start, land, coast),
          ...overviewCamera(el.clientWidth, el.clientHeight),
          projection: 'mercator',
          dragRotate: false,
          pitchWithRotate: false,
          renderWorldCopies: false,
          minZoom: 6.7,
          maxZoom: 12.7,
          maxPitch: 45,
          maxBounds: maxBounds(el.clientWidth),
          attributionControl: false,
          fadeDuration: 0,
        });
        mapRef.current = map;
        map.touchZoomRotate.disableRotation();
        map.touchPitch.disable();
        map.on('style.load', () => {
          try {
            addWaves(map!, PALETTES[currentLight.current]);
          } catch {
            /* Wave marks are decoration only. */
          }
          setReady(true);
        });
        map.on('click', 'hit', (e) => {
          const hit = e.features?.[0] as
            { properties?: { id?: unknown } } | undefined;
          const id = hit?.properties?.id;
          if (typeof id === 'string') latest.current.onSelectRiver?.(id);
        });
        map.on(
          'mouseenter',
          'hit',
          () => (map!.getCanvas().style.cursor = 'pointer'),
        );
        map.on('mouseleave', 'hit', () => (map!.getCanvas().style.cursor = ''));
        map.on('resize', () => {
          map!
            .setMaxBounds(maxBounds(el.clientWidth))
            .jumpTo(overviewCamera(el.clientWidth, el.clientHeight));
        });
        // Keep the HTML labels and pins on their coordinates.
        map.on('render', () => {
          const place = (node: HTMLElement | null, at: [number, number]) => {
            if (!node) return;
            const { x, y } = map!.project(at);
            const outside =
              x < -4 ||
              x > el.clientWidth + 4 ||
              y < -4 ||
              y > el.clientHeight + 4;
            node.style.transform = `translate(${x}px, ${y}px)`;
            node.style.visibility = outside ? 'hidden' : 'visible';
          };
          RIVERS.forEach((r, i) => place(markerEls.current[i], r.station));
          OVERLAYS.forEach((l, i) => place(labelEls.current[i], l.at));
        });
        map.on('error', (e) => {
          const msg = String(e.error?.message ?? '');
          if (/401|403|unauthorized|forbidden|access token/i.test(msg))
            latest.current.onProblem?.(
              'Mapbox rejected the token. Check its scopes and allowed URLs.',
            );
        });
      })
      .catch(() => {
        if (!disposed)
          latest.current.onProblem?.(
            'Map unavailable: the atlas images could not load.',
          );
      });
    return () => {
      disposed = true;
      map?.remove();
      mapRef.current = null;
    };
    // Created once; the light is handled by the effect below.
  }, []);

  // Restyle when the light changes.
  useEffect(() => {
    if (currentLight.current === light) return;
    currentLight.current = light;
    const map = mapRef.current;
    if (!map) return;
    let stale = false;
    const pal = PALETTES[light];
    Promise.all([
      pigment(ATLAS_FILES.relief, pal, false),
      pigment(ATLAS_FILES.tide, pal, true),
    ]).then(([land, coast]) => {
      if (!stale && mapRef.current === map)
        map.setStyle(atlasStyle(pal, land, coast));
    });
    return () => {
      stale = true;
    };
  }, [light]);

  const vars = {
    '--ink': p.ink,
    '--sea': p.sea,
    '--light': p.light,
  } as React.CSSProperties;

  return (
    <div className={styles.atlas} style={vars} data-light={light}>
      <div
        ref={container}
        className={styles.map}
        role="region"
        aria-label="Map of southern Vancouver Island and Vancouver"
      />
      <div className={`${styles.key} listed:hidden`} hidden={!ready}>
        {OVERLAYS.map((l, i) => (
          // A point on the map. The text is placed around it.
          <div
            key={l.name}
            ref={(n) => {
              labelEls.current[i] = n;
            }}
            className={styles.point}
          >
            {'side' in l ? (
              <span className={`${styles.town} ${styles[l.side]}`}>
                {l.name}
              </span>
            ) : (
              <span
                className={`${styles.area} ${styles[l.kind]} short:hidden`}
                style={{ rotate: `${l.angle}deg` }}
              >
                {l.name}
              </span>
            )}
          </div>
        ))}
        {RIVERS.map((r, i) => (
          // A point at the station: the pin is centred on it, a short line leads to the label.
          <div
            key={r.id}
            ref={(n) => {
              markerEls.current[i] = n;
            }}
            className={`${styles.point} ${styles.station}`}
            // A finger has no pointer to rest: it opens the river straight away.
            onPointerEnter={(e) =>
              e.pointerType === 'mouse' && onPreviewRiver?.(r.id)
            }
            onPointerLeave={() => onPreviewRiver?.(null)}
            onFocus={(e) =>
              e.target.matches(':focus-visible') && onPreviewRiver?.(r.id)
            }
            onBlur={() => onPreviewRiver?.(null)}
          >
            {/* Pressing the pin is the same as pressing the label. */}
            <Image
              src="/map-pins/river-pin-mobile.svg"
              alt=""
              width={26}
              height={26}
              className="absolute max-w-none -translate-1/2 sm:hidden"
              onClick={() => onSelectRiver?.(r.id)}
            />
            <Image
              src="/map-pins/river-pin-desktop.svg"
              alt=""
              width={28}
              height={28}
              className="absolute hidden max-w-none -translate-1/2 sm:block"
              onClick={() => onSelectRiver?.(r.id)}
            />
            <div
              className={`absolute before:absolute before:bg-accent ${labelSides[r.label]} ${lineSizes[r.label]}`}
            >
              <RiverLabel
                id={r.id}
                name={r.name}
                active={activeRiver === r.id}
                onClick={() => onSelectRiver?.(r.id)}
              />
              {r.id === 'cowichan' && (
                <MapCallout hidden={activeRiver !== null} />
              )}
            </div>
          </div>
        ))}
      </div>
      <p className={styles.credits} hidden={!ready}>
        {CREDITS.map(([name, href]) => (
          <span key={name}>
            <a href={href} target="_blank" rel="noopener noreferrer">
              {name}
            </a>
          </span>
        ))}
        <button type="button" onClick={() => setSourcesOpen(true)}>
          Sources
        </button>
        <a
          href={AUTHOR.portfolio}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.author}
        >
          Made by {AUTHOR.name}
        </a>
      </p>
      {sourcesOpen && (
        <Dialog
          label="Sources and licences"
          onClose={() => setSourcesOpen(false)}
        >
          <SourcesPanel onClose={() => setSourcesOpen(false)} />
        </Dialog>
      )}
    </div>
  );
}

export default AtlasMap;
