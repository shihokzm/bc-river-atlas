import {
  cameraAt,
  phoneShift,
  cross,
  norm,
  sub,
  smooth,
  riverCenter,
  riverWidth,
  waterHeight,
} from './riverGeometry';
import type { Light } from './types';
export function createAmbience(canvas: HTMLCanvasElement) {
  const TAU = Math.PI * 2;
  const ac = canvas.getContext('2d');
  let W = 1,
    H = 1,
    D = 1,
    current = 0,
    cam = cameraAt(0),
    fw: number[] = [],
    rt: number[] = [],
    up: number[] = [],
    shift = 0,
    focal = 1,
    reduced = false,
    mode: Light = 'day';
  function setup(k: ReturnType<typeof cameraAt>) {
    cam = k;
    fw = norm(sub(k.look, k.eye));
    rt = norm(cross(fw, [0, 1, 0]));
    up = norm(cross(rt, fw));
    focal = H / (2 * Math.tan((k.fov * Math.PI) / 360));
  }
  function point(x: number, y: number, z: number) {
    x -= cam.eye[0];
    y -= cam.eye[1];
    z -= cam.eye[2];
    return [
      x * rt[0] + y * rt[1] + z * rt[2],
      x * up[0] + y * up[1] + z * up[2],
      x * fw[0] + y * fw[1] + z * fw[2],
    ];
  }
  function screen(p: number[]): [number, number] {
    return [
      W * 0.5 + (p[0] * focal) / p[2],
      H * 0.5 - shift - (p[1] * focal) / p[2],
    ];
  }
  let lastAmbience = -Infinity,
    lastAmbientProgress = -1,
    lastAmbientLight = '',
    lastReduced: boolean | null = null;
  function drawAmbience(ms: number, t: number) {
    const light = mode;
    if (
      ms - lastAmbience < 45 &&
      !reduced &&
      lastReduced === reduced &&
      lastAmbientProgress === current &&
      lastAmbientLight === light
    )
      return;
    if (
      reduced &&
      lastAmbientProgress === current &&
      lastAmbientLight === light &&
      lastReduced === reduced
    )
      return;
    lastAmbience = ms;
    lastAmbientProgress = current;
    lastAmbientLight = light;
    lastReduced = reduced;
    ac!.setTransform(D, 0, 0, D, 0, 0);
    ac!.clearRect(0, 0, W, H);
    const sub = cam.underwater;
    if (sub > 0.58) {
      const fade =
        smooth(0.58, 0.94, sub) *
        (light === 'night' ? 0.32 : light === 'dawn' ? 0.65 : 1);
      // Soft refracted rays. Screen-space, intentionally illustrative.
      ac!.save();
      ac!.globalCompositeOperation = 'screen';
      for (let i = 0; i < 5; i++) {
        const x = W * (0.19 + i * 0.19 + 0.022 * Math.sin(t * 0.19 + i)),
          w = W * (0.048 + 0.012 * (i % 2)),
          bend = W * (-0.19 + 0.07 * i);
        const g = ac!.createLinearGradient(0, 0, 0, H * 0.78);
        g.addColorStop(0, 'rgba(225,248,216,' + 0.12 * fade + ')');
        g.addColorStop(0.34, 'rgba(210,244,224,' + 0.065 * fade + ')');
        g.addColorStop(1, 'rgba(210,244,224,0)');
        ac!.fillStyle = g;
        ac!.beginPath();
        ac!.moveTo(x - w * 0.35, -20);
        ac!.lineTo(x + w * 0.35, -20);
        ac!.lineTo(x + bend + w * 2.3, H * 0.82);
        ac!.lineTo(x + bend - w * 2.3, H * 0.82);
        ac!.closePath();
        ac!.fill();
      }
      // Dim broken caustic curves, fading with depth.
      ac!.lineWidth = 0.75;
      for (let i = 0; i < 13; i++) {
        const x = W * ((i * 0.193 + 0.008 * Math.sin(t * 0.8 + i)) % 1),
          y = H * (0.67 + 0.29 * (((i * 7) % 13) / 13)),
          r = W * (0.026 + 0.014 * (i % 4));
        ac!.strokeStyle = 'rgba(206,244,221,' + 0.06 * fade + ')';
        ac!.beginPath();
        ac!.ellipse(
          x,
          y,
          r,
          r * 0.23,
          0.16 * Math.sin(i),
          0.15 + Math.sin(t * 0.35 + i) * 0.5,
          Math.PI * 1.48,
        );
        ac!.stroke();
      }
      ac!.restore();
      for (let i = 0; i < 15; i++) {
        const u = (i * 0.137 + t * (0.014 + (i % 3) * 0.005)) % 1,
          x =
            W * (0.08 + (((i * 7) % 17) / 17) * 0.84) +
            Math.sin(u * 8 + i) * W * 0.018,
          y = H * (1.08 - u * 1.16),
          r = (1 + (i % 4) * 0.62) * Math.min(1.4, W / 700);
        ac!.strokeStyle = 'rgba(228,247,235,' + 0.19 * fade + ')';
        ac!.lineWidth = 0.8;
        ac!.beginPath();
        ac!.arc(x, y, r, 0, TAU);
        ac!.stroke();
      }
    } else {
      // Subtle water-surface ripples placed along the actual river's edges.
      for (let i = 0; i < 16; i++) {
        let x = -8 + i * 1.12,
          lane = (i % 2 ? 1 : -1) * (0.68 + 0.12 * Math.sin(i)),
          z = riverCenter(x) + riverWidth(x) * lane;
        let k = (i * 0.23 + t * 0.22) % 1,
          r = 0.045 + k * 0.17;
        const pts: [number, number][] = [];
        for (let j = 0; j <= 12; j++) {
          let a = (j / 12) * Math.PI * 1.55,
            xx = x + Math.cos(a) * r,
            zz = z + Math.sin(a) * r * 0.62,
            p = point(xx, waterHeight(xx) + 0.036, zz);
          if (p[2] < 0.2) {
            pts.length = 0;
            break;
          }
          pts.push(screen(p));
        }
        if (pts.length < 2) continue;
        ac!.strokeStyle =
          'rgba(228,245,225,' + 0.24 * (1 - k) * (1 - sub) + ')';
        ac!.lineWidth = 1;
        ac!.beginPath();
        ac!.moveTo(...pts[0]);
        for (let p of pts.slice(1)) ac!.lineTo(...p);
        ac!.stroke();
      }
    }
  }

  return {
    dispose() {
      canvas.width = 1;
      canvas.height = 1;
    },
    resize(w: number, h: number) {
      W = w;
      H = h;
      D = Math.min(
        canvas.ownerDocument.defaultView?.devicePixelRatio || 1,
        w < 650 ? 1 : 1.5,
      );
      canvas.width = Math.round(w * D);
      canvas.height = Math.round(h * D);
      lastAmbientProgress = -1;
    },
    render(
      progress: number,
      ms: number,
      t: number,
      light: Light,
      reduce: boolean,
    ) {
      if (!ac) return;
      current = progress;
      mode = light;
      reduced = reduce;
      shift = phoneShift(progress, W, H);
      setup(cameraAt(progress));
      drawAmbience(ms, t);
    },
  };
}
