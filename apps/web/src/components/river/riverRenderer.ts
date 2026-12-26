import * as THREE from 'three';
import {
  cameraAt,
  phoneShift,
  createLandscape,
  fishMesh,
  paintSky,
  riverCenter,
  riverWidth,
  waterHeight,
  type MeshData,
} from './riverGeometry';
import { paintUnderwater, underwaterFade } from './riverUnderwater';
import type { createFishMotion } from './fishMotion';
import type { Light } from './types';
export function createRiverRenderer(
  canvas: HTMLCanvasElement,
  motion: ReturnType<typeof createFishMotion>,
  landscape = createLandscape(),
) {
  const { fishPose, fishVariants } = motion;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
  });
  renderer.setPixelRatio(
    Math.min(canvas.ownerDocument.defaultView?.devicePixelRatio || 1, 1.7),
  );
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const skyCanvas = canvas.ownerDocument.createElement('canvas');
  const skyTexture = new THREE.CanvasTexture(skyCanvas);
  skyTexture.colorSpace = THREE.SRGBColorSpace;
  scene.background = skyTexture;
  let skyKey = '';
  const fog = new THREE.Fog('#164c52', 12, 46);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(51, 1, 0.035, 90);
  const toGeometry = (data: MeshData) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(data.positions, 3),
    );
    const colors: number[] = [];
    for (let i = 0; i < data.colors.length; i += 3) {
      const c = new THREE.Color().setRGB(
        data.colors[i],
        data.colors[i + 1],
        data.colors[i + 2],
        THREE.SRGBColorSpace,
      );
      colors.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return g;
  };
  const land = new THREE.Mesh(
    toGeometry(landscape.land),
    new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }),
  );
  scene.add(land);
  const water = new THREE.Mesh(
    toGeometry(landscape.water),
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      opacity: 1,
    }),
  );
  water.renderOrder = 2;
  scene.add(water);
  // The underwater picture fills the screen, in front of the land and behind the fish.
  const pictureCanvas = canvas.ownerDocument.createElement('canvas');
  const picture = new THREE.CanvasTexture(pictureCanvas);
  picture.colorSpace = THREE.SRGBColorSpace;
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: { map: { value: picture }, opacity: { value: 0 } },
      vertexShader:
        'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader:
        'uniform sampler2D map; uniform float opacity; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(map, vUv).rgb, opacity);\n#include <colorspace_fragment>\n}',
      transparent: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  backdrop.frustumCulled = false;
  backdrop.renderOrder = 4;
  scene.add(backdrop);
  let pictureKey = '';
  const fishes = Array.from({ length: fishVariants.length }, (_, i) => {
    const f = new THREE.Mesh(
      toGeometry(fishMesh(fishVariants[i])),
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        // Draws after the backdrop.
        transparent: true,
      }),
    );
    f.renderOrder = 5;
    f.geometry.userData.base = f.geometry.attributes.position.array.slice();
    f.userData.variant = fishVariants[i];
    f.frustumCulled = false;
    scene.add(f);
    return f;
  });
  const flowPositions = new Float32Array(80 * 6),
    flowGeo = new THREE.BufferGeometry();
  flowGeo.setAttribute('position', new THREE.BufferAttribute(flowPositions, 3));
  const flow = new THREE.LineSegments(
    flowGeo,
    new THREE.LineBasicMaterial({
      color: '#d2f4db',
      transparent: true,
      opacity: 0.55,
    }),
  );
  flow.frustumCulled = false;
  flow.renderOrder = 3;
  scene.add(flow);
  let W = 1,
    H = 1;
  function resize(w: number, h: number) {
    W = w;
    H = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  function render(progress: number, t: number, light: Light) {
    const k = cameraAt(progress);
    camera.position.set(k.eye[0], k.eye[1], k.eye[2]);
    camera.lookAt(k.look[0], k.look[1], k.look[2]);
    camera.fov = k.fov;
    // This also updates the projection matrix.
    camera.setViewOffset(W, H, 0, phoneShift(progress, W, H), W, H);
    water.material.opacity = k.waterOpacity;
    const key = [
      light,
      k.underwater > 0.5,
      canvas.clientWidth,
      canvas.clientHeight,
      k.underwater > 0.5 || light === 'night' ? 0 : Math.floor(t / 2),
    ].join(':');
    if (key !== skyKey) {
      skyKey = key;
      skyCanvas.width = Math.max(1, canvas.clientWidth);
      skyCanvas.height = Math.max(1, canvas.clientHeight);
      paintSky(
        skyCanvas.getContext('2d')!,
        skyCanvas.width,
        skyCanvas.height,
        light,
        k.underwater > 0.5,
        t,
      );
      skyTexture.needsUpdate = true;
      fog.color.set(
        k.underwater > 0.5
          ? '#3f9fa6'
          : light === 'day'
            ? '#bbd7d6'
            : light === 'dawn'
              ? '#a9b4b7'
              : '#52718a',
      );
      fog.near = k.underwater > 0.5 ? 3 : 10;
      fog.far = k.underwater > 0.5 ? 13 : 40;
    }
    const fade = underwaterFade(k.underwater);
    backdrop.visible = fade > 0;
    backdrop.material.uniforms.opacity.value = fade;
    land.visible = water.visible = flow.visible = fade < 1;
    if (backdrop.visible && pictureKey !== `${W}:${H}`) {
      pictureKey = `${W}:${H}`;
      const ratio = renderer.getPixelRatio();
      pictureCanvas.width = Math.round(W * ratio);
      pictureCanvas.height = Math.round(H * ratio);
      const c = pictureCanvas.getContext('2d')!;
      c.scale(ratio, ratio);
      paintUnderwater(c, W, H);
      // A texture cannot change size, so upload a new one.
      picture.dispose();
      picture.needsUpdate = true;
    }
    for (let i = 0; i < fishes.length; i++) {
      const f = fishes[i],
        p = fishPose(i, t, progress),
        variant = p.variant ?? fishVariants[i];
      if (f.userData.variant !== variant) {
        f.geometry.dispose();
        f.geometry = toGeometry(fishMesh(variant));
        f.geometry.userData.base = f.geometry.attributes.position.array.slice();
        f.userData.variant = variant;
      }
      f.visible = k.underwater > 0.5 && p.visible;
      f.position.set(p.x, p.y, p.z);
      f.rotation.y = -p.yaw;
      f.scale.setScalar(p.scale);
      const a = f.geometry.attributes.position,
        b = f.geometry.userData.base;
      for (let j = 0; j < a.array.length; j += 3) {
        const x = b[j];
        a.array[j + 2] =
          b[j + 2] +
          (p.tailAmplitude ?? 0.12) *
            Math.sin(p.phase + x * 3) *
            Math.pow(Math.max(0, (0.48 - x) / 1.5), 2);
      }
      a.needsUpdate = true;
    }
    for (let i = 0; i < 80; i++) {
      const x = -12 + ((i / 80 + t * 0.028) % 1) * 29,
        lane = Math.sin(i * 12.989) * 0.77,
        xx = x + 0.12 + 0.12 * (i % 3);
      flowPositions.set(
        [
          x,
          waterHeight(x) + 0.027,
          riverCenter(x) + riverWidth(x) * lane,
          xx,
          waterHeight(xx) + 0.027,
          riverCenter(xx) + riverWidth(xx) * lane,
        ],
        i * 6,
      );
    }
    flowGeo.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  }
  function project(p: number[]): [number, number, boolean] {
    const v = new THREE.Vector3(p[0], p[1], p[2]).project(camera);
    return [
      ((v.x + 1) / 2) * canvas.clientWidth,
      ((1 - v.y) / 2) * canvas.clientHeight,
      v.z < 1 && v.z > -1,
    ];
  }
  function dispose() {
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) {
        o.geometry.dispose();
        const materials = Array.isArray(o.material) ? o.material : [o.material];
        materials.forEach((m) => m.dispose());
      }
    });
    skyTexture.dispose();
    picture.dispose();
    scene.background = null;
    scene.clear();
    renderer.dispose();
  }
  return { renderer, scene, camera, resize, render, project, dispose };
}
