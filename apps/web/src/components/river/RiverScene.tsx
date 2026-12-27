'use client';

import { useEffect, useRef, useState } from 'react';
import { createRiverRenderer } from './riverRenderer';
import { createRiverFallback } from './riverFallback';
import { underwaterFade } from './riverUnderwater';
import { createAmbience } from './riverAmbience';
import { createFishMotion } from './fishMotion';
import {
  cameraAt,
  createLandscape,
  landmarks,
  normalizeProgress,
  smooth,
} from './riverGeometry';
import { createFrameLoop } from './frameLoop';
import type { RiverSceneProps } from './types';
import styles from './RiverScene.module.css';
export { VIEW_PROGRESS } from './types';
export type { RiverSceneProps, Light, Species, Landmark } from './types';

/** Visual-only scene. Parent owns all navigation, timing and data. */
export function RiverScene(props: RiverSceneProps) {
  const root = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    fallback = useRef<HTMLCanvasElement>(null),
    flow = useRef<HTMLCanvasElement>(null),
    ambience = useRef<HTMLCanvasElement>(null),
    tint = useRef<HTMLDivElement>(null);
  const pins = useRef<(HTMLButtonElement | null)[]>([]);
  const latest = useRef(props);
  const invalidate = useRef<() => void>(() => {});
  const [error, setError] = useState<string | null>(null);
  // No renderer recreation or camera easing when props change.
  useEffect(() => {
    latest.current = props;
    invalidate.current();
  }, [props]);
  useEffect(() => {
    if (
      !root.current ||
      !canvas.current ||
      !fallback.current ||
      !flow.current ||
      !ambience.current
    )
      return;
    const el = root.current,
      c = canvas.current,
      fb = fallback.current,
      fc = flow.current,
      ac = ambience.current;
    const doc = el.ownerDocument;
    const motion = createFishMotion(),
      landscape = createLandscape();
    let renderer:
      | ReturnType<typeof createRiverRenderer>
      | ReturnType<typeof createRiverFallback>;
    let software = false;
    c.hidden = false;
    fb.hidden = true;
    fc.hidden = true;
    try {
      renderer = createRiverRenderer(c, motion, landscape);
    } catch {
      try {
        renderer = createRiverFallback(fb, fc, landscape, motion);
        software = true;
        c.hidden = true;
        fb.hidden = false;
        fc.hidden = false;
      } catch {
        const timer = setTimeout(() =>
          setError('River rendering is unavailable.'),
        );
        return () => clearTimeout(timer);
      }
    }
    const atmosphere = createAmbience(ac);
    let W = 0,
      H = 0,
      resizePending = true,
      lastDraw = -Infinity,
      intersecting = false;
    function positionPins(current: number) {
      const occupied: {
        left: number;
        right: number;
        top: number;
        bottom: number;
      }[] = [];
      landmarks.forEach((a, i) => {
        const e = pins.current[i];
        if (!e) return;
        const names = latest.current.landmarkNames,
          name = names[a.id];
        const p = renderer.project([a.x, a.y, a.z]),
          visibility = 1 - smooth(0.72, 0.8, current);
        const inside =
          p[2] && p[0] > 65 && p[0] < W - 65 && p[1] > 70 && p[1] < H - 100;
        // A phone only has room for one: the lake, or else the river.
        const shown =
          name !== undefined &&
          (W >= 640 || a.id === (names.lake ? 'lake' : 'river'));
        e.hidden = !(visibility > 0.001 && inside && shown);
        e.style.opacity = String(visibility);
        if (e.hidden) return;
        const w = e.offsetWidth || name!.length * 7 + 25,
          h = e.offsetHeight || 28;
        const offsets = [
          [0, -16],
          [0, -55],
          [0, 25],
          [-w * 0.65, -25],
          [w * 0.65, -25],
          [-w * 0.75, 20],
          [w * 0.75, 20],
        ];
        const [dx, dy] =
          offsets.find(([x, y]) => {
            const q = {
              left: p[0] + x - w / 2,
              right: p[0] + x + w / 2,
              top: p[1] + y - h / 2,
              bottom: p[1] + y + h / 2,
            };
            return (
              q.left > 8 &&
              q.right < W - 8 &&
              q.top > 8 &&
              q.bottom < H - 8 &&
              !occupied.some(
                (b) =>
                  q.left < b.right + 6 &&
                  q.right > b.left - 6 &&
                  q.top < b.bottom + 6 &&
                  q.bottom > b.top - 6,
              )
            );
          }) ?? offsets[0];
        e.style.left = p[0] + dx + 'px';
        e.style.top = p[1] + dy + 'px';
        occupied.push({
          left: p[0] + dx - w / 2,
          right: p[0] + dx + w / 2,
          top: p[1] + dy - h / 2,
          bottom: p[1] + dy + h / 2,
        });
      });
    }

    const loop = createFrameLoop({
      request: (cb) => requestAnimationFrame(cb),
      cancel: (id) => cancelAnimationFrame(id),
      isReduced: () => latest.current.reducedMotion,
      draw(ms, seconds, dirty) {
        if (W <= 0 || H <= 0) return;
        const { progress, light, selectedSpecies, reducedMotion } =
          latest.current;
        const current = normalizeProgress(progress);
        // Keep the original software fallback responsive during scrubbing, but
        // throttle its idle animation. WebGL renders the exact controlled progress.
        if (
          software &&
          !dirty &&
          !resizePending &&
          ms - lastDraw < (W < 650 ? 100 : 65)
        )
          return;
        if (resizePending) {
          renderer.resize(W, H);
          atmosphere.resize(W, H);
          resizePending = false;
        }
        motion.update(current, W, H, reducedMotion, selectedSpecies, seconds);
        renderer.render(current, seconds, light);
        positionPins(current);
        atmosphere.render(current, ms, seconds, light, reducedMotion);
        if (tint.current)
          // Only while the water closes in. The picture has its own colours.
          tint.current.style.opacity = String(
            cameraAt(current).underwater *
              (1 - underwaterFade(cameraAt(current).underwater)),
          );
        lastDraw = ms;
      },
    });
    invalidate.current = loop.invalidate;
    const syncVisibility = () =>
      loop.setActive(
        intersecting && W > 0 && H > 0 && doc.visibilityState !== 'hidden',
      );
    const resize = () => {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (w !== W || h !== H) {
        W = w;
        H = h;
        resizePending = true;
        loop.invalidate();
      }
      syncVisibility();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(el);
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries.find((e) => e.target === el);
        if (entry) {
          intersecting = entry.isIntersecting && entry.intersectionRatio > 0;
          syncVisibility();
        }
      },
      { threshold: [0, 0.001] },
    );
    intersectionObserver.observe(el);
    doc.addEventListener('visibilitychange', syncVisibility);
    resize();
    return () => {
      loop.dispose();
      invalidate.current = () => {};
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      doc.removeEventListener('visibilitychange', syncVisibility);
      renderer.dispose();
      atmosphere.dispose();
      // Clear only the software buffers; Three.js owns its canvas resources.
      fb.width = fb.height = fc.width = fc.height = 1;
    };
  }, []);
  const underwater =
    cameraAt(normalizeProgress(props.progress)).underwater > 0.5;
  return (
    <div
      ref={root}
      className={styles.scene}
      data-light={props.light}
      data-underwater={underwater}
    >
      <canvas
        ref={canvas}
        className={styles.canvas}
        role="img"
        aria-label={`Illustrative ${props.landmarkNames.river ?? 'river'} watershed`}
      />
      <canvas
        ref={fallback}
        className={styles.canvas}
        hidden
        aria-hidden="true"
      />
      <canvas ref={flow} className={styles.overlay} hidden aria-hidden="true" />
      <div ref={tint} className={styles.diveTint} aria-hidden="true" />
      <canvas ref={ambience} className={styles.overlay} aria-hidden="true" />
      {landmarks.map((a, i) => (
        <button
          key={a.id}
          ref={(node) => {
            pins.current[i] = node;
          }}
          type="button"
          className={styles.landmark}
          hidden
          disabled={!props.onLandmarkSelect}
          onClick={() => props.onLandmarkSelect?.(a.id)}
        >
          {props.landmarkNames[a.id]}
        </button>
      ))}
      <div className={styles.shade} aria-hidden="true" />
      <div className={styles.disclaimer}>
        {underwater
          ? 'Illustrated fish · Not a live count'
          : 'Illustrative watershed · Not to scale'}
      </div>
      {error && (
        <p className={styles.status} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
export default RiverScene;
