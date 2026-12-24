'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import RiverLabel from '@/src/components/map-ui/RiverLabel';
import { addWaves, atlasStyle, PALETTES, pigment } from './atlasStyle';
import {
  ATLAS_FILES,
  LABEL_PLACEMENT,
  MAJOR_TOWNS,
  MAX_BOUNDS,
  overviewCamera,
  RIVERS,
  SEA_LABEL,
} from './atlasData';
import type { AtlasMapProps } from './types';
import styles from './AtlasMap.module.css';

type Label = {
  name: string;
  at: [number, number];
  kind: 'town' | 'major' | 'sea';
};
type TownFile = {
  features: {
    properties: { name: string };
    geometry: { coordinates: number[] };
  }[];
};

const ATTRIBUTION =
  '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a> · ' +
  '<a href="https://openfreemap.org/">OpenFreeMap</a> · ' +
  '<a href="https://openmaptiles.org/">© OpenMapTiles</a> · ' +
  '<a href="https://registry.opendata.aws/terrain-tiles/">Mapzen</a>';

/** Visual-only map. The parent owns light, focus and what happens after a river is chosen. */
export function AtlasMap({
  light,
  focus,
  reducedMotion,
  flight,
  onSelectRiver,
}: AtlasMapProps) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const labelEls = useRef<(HTMLElement | null)[]>([]);
  const markerEls = useRef<(HTMLDivElement | null)[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const latest = useRef({ focus, reducedMotion, flight, onSelectRiver });
  const [labels, setLabels] = useState<Label[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const labelsRef = useRef<Label[]>([]);
  labelsRef.current = labels;
  const currentLight = useRef(light);
  const p = PALETTES[light];

  useEffect(() => {
    latest.current = { focus, reducedMotion, flight, onSelectRiver };
  });

  // Town labels from public/atlas/towns.json.
  useEffect(() => {
    let cancelled = false;
    fetch(ATLAS_FILES.towns)
      .then((r) => r.json())
      .then((fc: TownFile) => {
        if (cancelled) return;
        const towns: Label[] = fc.features.map((f) => ({
          name: f.properties.name,
          at: f.geometry.coordinates as [number, number],
          kind: MAJOR_TOWNS.includes(f.properties.name) ? 'major' : 'town',
        }));
        setLabels([...towns, { ...SEA_LABEL, kind: 'sea' }]);
      })
      .catch(() => {
        /* Labels are optional; the map still works without them. */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Create the map once. Light changes restyle it below.
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!token) {
      setError('Map unavailable: NEXT_PUBLIC_MAPBOX_TOKEN is not set.');
      return;
    }
    if (!mapboxgl.supported()) {
      setError('Map unavailable: WebGL is turned off in this browser.');
      return;
    }
    let disposed = false;
    let map: mapboxgl.Map | null = null;
    const start = PALETTES[light];
    Promise.all([
      pigment(ATLAS_FILES.relief, start, false),
      pigment(ATLAS_FILES.tide, start, true),
    ])
      .then(([land, coast]) => {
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
          maxBounds: MAX_BOUNDS,
          attributionControl: false,
          fadeDuration: 0,
        });
        mapRef.current = map;
        map.touchZoomRotate.disableRotation();
        map.touchPitch.disable();
        map.addControl(
          new mapboxgl.AttributionControl({
            compact: el.clientWidth < 710,
            customAttribution: ATTRIBUTION,
          }),
        );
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
          if (
            latest.current.focus === 'overview' &&
            latest.current.flight === undefined
          )
            map!.jumpTo(overviewCamera(el.clientWidth, el.clientHeight));
        });
        map.on('render', () => positionOverlays(map!));
        map.on('error', (e) => {
          const msg = String(e.error?.message ?? '');
          if (/401|403|unauthorized|forbidden|access token/i.test(msg))
            setError(
              'Mapbox rejected the token. Check its scopes and allowed URLs.',
            );
        });
      })
      .catch(() => {
        if (!disposed)
          setError('Map unavailable: the atlas images could not load.');
      });
    return () => {
      disposed = true;
      map?.remove();
      mapRef.current = null;
    };
    // Created once; light and focus are handled by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  // Move the camera when the parent changes focus.
  useEffect(() => {
    const map = mapRef.current;
    const el = container.current;
    if (!map || !el || !ready || flight !== undefined) return;
    const river = RIVERS.find((r) => r.id === focus);
    const camera = river
      ? { ...river.camera, bearing: 0 }
      : overviewCamera(el.clientWidth, el.clientHeight);
    map.easeTo({ ...camera, duration: reducedMotion ? 0 : 1250 });
  }, [focus, reducedMotion, ready, flight]);

  // Scroll-driven camera: blend from the overview to the river camera.
  useEffect(() => {
    const map = mapRef.current;
    const el = container.current;
    if (!map || !el || !ready || flight === undefined) return;
    const t = Math.min(1, Math.max(0, flight));
    const e = t * t * (3 - 2 * t);
    const from = overviewCamera(el.clientWidth, el.clientHeight);
    const to = (RIVERS.find((r) => r.id === focus) ?? RIVERS[0]).camera;
    const mix = (a: number, b: number) => a + (b - a) * e;
    map.jumpTo({
      center: [
        mix(from.center[0], to.center[0]),
        mix(from.center[1], to.center[1]),
      ],
      zoom: mix(from.zoom, to.zoom),
      pitch: mix(from.pitch, to.pitch),
      bearing: 0,
    });
  }, [flight, focus, ready]);

  // Keep HTML labels and station markers on their coordinates.
  function positionOverlays(map: mapboxgl.Map) {
    const el = container.current;
    if (!el) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    RIVERS.forEach((r, i) => {
      const m = markerEls.current[i];
      if (!m) return;
      const a = map.project(r.station);
      m.style.transform = `translate(${a.x}px, ${a.y}px)`;
      m.style.visibility =
        a.x < -4 || a.x > w + 4 || a.y < -4 || a.y > h + 4
          ? 'hidden'
          : 'visible';
    });
    labelsRef.current.forEach((l, i) => {
      const node = labelEls.current[i];
      if (!node) return;
      const pt = map.project(l.at);
      const place = LABEL_PLACEMENT[l.name];
      let x = l.kind === 'sea' ? pt.x - node.offsetWidth / 2 : pt.x + 9;
      let y = pt.y - node.offsetHeight / 2;
      if (place === 'above') y = pt.y - node.offsetHeight - 10;
      if (place === 'belowLeft') {
        // Tuck the label under the station marker so it does not cover it.
        const s = map.project(RIVERS[0].station);
        x = Math.min(pt.x, s.x) - node.offsetWidth - 12;
        y = Math.max(pt.y + 6, s.y + 12);
      }
      const west =
        l.kind !== 'sea' &&
        (place === 'belowLeft' || x + node.offsetWidth > w - 8);
      if (west && place !== 'belowLeft') x = pt.x - 10 - node.offsetWidth;
      node.classList.toggle(styles.west, west);
      node.classList.toggle(styles.noDot, place !== undefined);
      node.style.visibility =
        y < 0 || y > h - 23 || x < 2 || x + node.offsetWidth > w - 2
          ? 'hidden'
          : 'visible';
      node.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    });
  }

  // Re-place overlays once labels arrive.
  useEffect(() => {
    if (mapRef.current) positionOverlays(mapRef.current);
  });

  const vars = {
    '--ink': p.ink,
    '--paper': p.paper,
    '--rose': p.rose,
    '--sea': p.sea,
    '--light': p.light,
  } as React.CSSProperties;

  return (
    <div className={styles.atlas} style={vars} data-light={light}>
      <div
        ref={container}
        className={styles.map}
        aria-label="Map of southern Vancouver Island and Vancouver"
      />
      <div className={styles.key} hidden={!ready}>
        {labels.map((l, i) => (
          <div
            key={l.name}
            ref={(n) => {
              labelEls.current[i] = n;
            }}
            className={
              l.kind === 'sea'
                ? styles.marine
                : `${styles.place} ${l.kind === 'major' ? styles.major : ''}`
            }
          >
            {l.name}
          </div>
        ))}
        {RIVERS.map((r, i) => (
          // A point at the station: the pin is centred on it, the label is beside it.
          <div
            key={r.id}
            ref={(n) => {
              markerEls.current[i] = n;
            }}
            className={styles.station}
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
            <div className="absolute left-5 -translate-y-1/2">
              <RiverLabel
                name={r.name}
                selected={focus === r.id}
                faded={focus !== r.id && RIVERS.some((o) => o.id === focus)}
                onClick={() => onSelectRiver?.(r.id)}
              />
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        className={styles.credits}
        hidden={!ready}
        onClick={() => dialog.current?.showModal()}
      >
        Sources & licences
      </button>
      <dialog ref={dialog} className={styles.notes}>
        <h2>Sources & licences</h2>
        <p>
          ©{' '}
          <a href="https://www.openstreetmap.org/copyright">
            OpenStreetMap contributors
          </a>{' '}
          via <a href="https://openfreemap.org">OpenFreeMap</a> and{' '}
          <a href="https://openmaptiles.org">OpenMapTiles</a> (ODbL). Water
          areas: OpenFreeMap. River line: OpenStreetMap contributors (ODbL).
          Terrain:{' '}
          <a href="https://registry.opendata.aws/terrain-tiles/">
            Mapzen Terrain Tiles
          </a>
          .
        </p>
        <p>
          Elevation data, delivered by Mapzen Terrain Tiles: Contains
          information licensed under the{' '}
          <a href="https://open.canada.ca/en/open-government-licence-canada">
            Open Government Licence – Canada
          </a>{' '}
          (Natural Resources Canada, CDEM). SRTM and GMTED2010 data courtesy of
          the U.S. Geological Survey. Global ETOPO1 terrain data U.S. National
          Oceanic and Atmospheric Administration. Not for navigation.{' '}
          <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">
            Attribution details
          </a>
          .
        </p>
        <p>
          Water level and flow: Data Source: Environment and Climate Change
          Canada. Contains information licenced under the{' '}
          <a href="https://eccc-msc.github.io/open-data/licence/readme_en">
            Data Server End-use Licence
          </a>{' '}
          of Environment and Climate Change Canada. Contains information
          licensed under the{' '}
          <a href="https://open.canada.ca/en/open-government-licence-canada">
            Open Government Licence – Canada
          </a>
          .
        </p>
        <p>
          Salmon counts: Fisheries and Oceans Canada,{' '}
          <a href="https://open.canada.ca/data/en/dataset/c48669a3-045b-400d-b730-48aafe8c5ee6">
            NuSEDS
          </a>
          . Contains information licensed under the Open Government Licence –
          Canada.
        </p>
        <p>
          Software:{' '}
          <a href="/licenses/THIRD-PARTY-LICENSES.txt">third-party licenses</a>.
        </p>
        <p>
          Terrain facets are derived from elevation data. Water marks are
          illustrative. Coastal colour indicates distance from shore, not water
          depth.
        </p>
        <button type="button" onClick={() => dialog.current?.close()}>
          Back to map
        </button>
      </dialog>
      {error && (
        <p className={styles.status} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default AtlasMap;
