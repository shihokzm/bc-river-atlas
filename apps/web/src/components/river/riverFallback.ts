import {
  cameraAt,
  phoneShift,
  clamp,
  cross,
  hex,
  lerp,
  mix,
  norm,
  paintSky,
  riverCenter,
  riverWidth,
  smooth,
  sub,
  waterHeight,
  fishMesh,
  salmonSpecies,
  type MeshData,
} from './riverGeometry';
import { paintUnderwater, underwaterFade } from './riverUnderwater';
import type { createFishMotion } from './fishMotion';
import type { Light } from './types';
type Face = { p: [number, number][]; z: number; c: number[]; alpha: number };
export function createRiverFallback(
  canvas: HTMLCanvasElement,
  overlay: HTMLCanvasElement,
  data: { land: MeshData; water: MeshData },
  motion: ReturnType<typeof createFishMotion>,
) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const oc = overlay.getContext('2d');
  if (!ctx || !oc) throw new Error('Canvas unavailable');
  const fishData = salmonSpecies.map((_, i) => fishMesh(i));
  const { fishPose, fishVariants } = motion;
  let W = 1,
    H = 1,
    D = 1,
    current = 0,
    cam = cameraAt(0),
    fw: number[] = [],
    rt: number[] = [],
    up: number[] = [],
    shift = 0,
    focal = 1;
  const picture = canvas.ownerDocument.createElement('canvas');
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
  function project(p: number[]): [number, number, boolean] {
    const a = point(p[0], p[1], p[2]);
    return [...screen(a), a[2] > 0.035];
  }
  function clip(ps: number[][]) {
    const out: number[][] = [];
    for (let i = 0; i < ps.length; i++) {
      const a = ps[i],
        b = ps[(i + 1) % ps.length],
        av = a[2] > 0.035,
        bv = b[2] > 0.035;
      if (av) out.push(a);
      if (av !== bv) {
        const t = (0.035 - a[2]) / (b[2] - a[2]);
        out.push(a.map((v, j) => lerp(v, b[j], t)));
      }
    }
    return out;
  }
  function addFaces(
    list: Face[],
    d: MeshData,
    alpha = 1,
    transform?: (p: number[]) => number[],
  ) {
    const v = d.positions,
      c = d.colors;
    for (let i = 0; i < v.length; i += 9) {
      let p: number[][] = [];
      for (let j = 0; j < 9; j += 3) {
        let a = [v[i + j], v[i + j + 1], v[i + j + 2]];
        if (transform) a = transform(a);
        p.push(point(a[0], a[1], a[2]));
      }
      const z = (p[0][2] + p[1][2] + p[2][2]) / 3;
      if (Math.max(p[0][2], p[1][2], p[2][2]) <= 0.035) continue;
      if (p.some((a) => a[2] <= 0.035)) p = clip(p);
      p = p.map(screen);
      if (
        !p.length ||
        p.every((a) => a[0] < 0) ||
        p.every((a) => a[0] > W) ||
        p.every((a) => a[1] < 0) ||
        p.every((a) => a[1] > H)
      )
        continue;
      list.push({ p: p as [number, number][], z, c: c.slice(i, i + 3), alpha });
    }
  }
  function cpu(t: number, light: Light) {
    ctx!.setTransform(D, 0, 0, D, 0, 0);
    paintSky(ctx!, W, H, light, cam.underwater > 0.5, t);
    const fade = underwaterFade(cam.underwater);
    let list: Face[] = [];
    if (fade < 1) {
      addFaces(list, data.land);
      addFaces(list, data.water, cam.waterOpacity);
      drawFaces(list, light);
      list = [];
    }
    if (fade > 0) {
      if (picture.width !== canvas.width || picture.height !== canvas.height) {
        picture.width = canvas.width;
        picture.height = canvas.height;
        const c = picture.getContext('2d')!;
        c.scale(D, D);
        paintUnderwater(c, W, H);
      }
      ctx!.globalAlpha = fade;
      ctx!.drawImage(picture, 0, 0, W, H);
      ctx!.globalAlpha = 1;
    }
    if (cam.underwater > 0.5)
      for (let i = 0; i < fishVariants.length; i++) {
        const f = fishPose(i, t, current);
        if (!f.visible) continue;
        addFaces(
          list,
          fishData[f.variant ?? fishVariants[i]],
          1,
          ([x, y, z]) => {
            z +=
              (f.tailAmplitude ?? 0.12) *
              Math.sin(f.phase + x * 3) *
              Math.pow(Math.max(0, (0.48 - x) / 1.5), 2);
            return [
              f.x + (x * Math.cos(f.yaw) - z * Math.sin(f.yaw)) * f.scale,
              f.y + y * f.scale,
              f.z + (x * Math.sin(f.yaw) + z * Math.cos(f.yaw)) * f.scale,
            ];
          },
        );
      }
    drawFaces(list, light);
  }
  function drawFaces(list: Face[], light: Light) {
    list.sort((a, b) => b.z - a.z);
    const mode = light,
      haze = hex(
        cam.underwater > 0.5
          ? '#3f9fa6'
          : mode === 'day'
            ? '#bbd7d6'
            : mode === 'dawn'
              ? '#a9b4b7'
              : '#52718a',
      );
    for (const f of list) {
      const c = mix(
        f.c,
        haze,
        smooth(
          cam.underwater > 0.5 ? 3 : 10,
          cam.underwater > 0.5 ? 13 : 40,
          f.z,
        ),
      );
      ctx!.globalAlpha = f.alpha;
      ctx!.fillStyle =
        ctx!.strokeStyle = `rgb(${c.map((v) => Math.round(v * 255)).join(',')})`;
      ctx!.beginPath();
      ctx!.moveTo(...f.p[0]);
      for (const p of f.p.slice(1)) ctx!.lineTo(...p);
      ctx!.closePath();
      ctx!.fill();
      if (f.alpha === 1) {
        ctx!.lineWidth = 0.6;
        ctx!.stroke();
      }
    }
    ctx!.globalAlpha = 1;
  }
  function flow(t: number) {
    oc!.setTransform(D, 0, 0, D, 0, 0);
    oc!.clearRect(0, 0, W, H);
    if (underwaterFade(cam.underwater) === 1) return;
    for (let i = 0; i < 80; i++) {
      const x = -12 + ((i / 80 + t * 0.028) % 1) * 29,
        lane = Math.sin(i * 12.989) * 0.77,
        xx = x + 0.12 + 0.12 * (i % 3),
        a = point(
          x,
          waterHeight(x) + 0.028,
          riverCenter(x) + riverWidth(x) * lane,
        ),
        b = point(
          xx,
          waterHeight(xx) + 0.028,
          riverCenter(xx) + riverWidth(xx) * lane,
        );
      if (a[2] < 0.25 || b[2] < 0.25) continue;
      const p = screen(a),
        q = screen(b);
      oc!.strokeStyle = 'rgba(214,247,224,.49)';
      oc!.lineWidth = clamp((3.1 / a[2]) * 2, 0.6, 2.3);
      oc!.beginPath();
      oc!.moveTo(...p);
      oc!.lineTo(...q);
      oc!.stroke();
    }
  }

  function resize(w: number, h: number) {
    W = w;
    H = h;
    D = Math.min(
      canvas.ownerDocument.defaultView?.devicePixelRatio || 1,
      w < 650 ? 1 : 1.5,
    );
    for (const c of [canvas, overlay]) {
      c.width = Math.round(W * D);
      c.height = Math.round(H * D);
    }
  }
  function render(progress: number, t: number, light: Light) {
    current = progress;
    shift = phoneShift(current, W, H);
    setup(cameraAt(current));
    cpu(t, light);
    flow(t);
  }
  return {
    resize,
    render,
    project,
    dispose() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      oc.clearRect(0, 0, overlay.width, overlay.height);
    },
  };
}
