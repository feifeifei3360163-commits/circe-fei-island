import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos;
export const rng =
  (seed = 2026) =>
  () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
export const pick = (random, list) => list[Math.floor(random() * list.length)];
const shapes = new Map(),
  paints = new Map();
function cached(id, make) {
  if (!shapes.has(id)) shapes.set(id, make());
  return shapes.get(id);
}
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent?.add(g);
  g.position.set(x, y, z);
  return g;
}
export function paint(c) {
  if (c.isMaterial) return c;
  if (!paints.has(c)) paints.set(c, new T.MeshLambertMaterial({ color: c }));
  return paints.get(c);
}
export function mesh(g, geo, c, x = 0, y = 0, z = 0) {
  let material = paint(c);
  if (geo.attributes.color) {
    const key = 'petal' + c;
    if (!paints.has(key)) paints.set(key, new T.MeshLambertMaterial({ color: c, vertexColors: true }));
    material = paints.get(key);
  }
  const o = new T.Mesh(geo, material);
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  g.add(o);
  return o;
}
export function box(g, c, x, y, z, w, h, d, r = 0) {
  const geo = r
    ? cached([w, h, d, r].join(':'), () => new RoundedBoxGeometry(w, h, d, 1, r))
    : cached('cube', () => new T.BoxGeometry());
  const o = mesh(g, geo, c, x, y, z);
  if (!r) o.scale.set(w, h, d);
  return o;
}
export function ball(g, c, x, y, z, w, h = w, d = w, n = 10) {
  const o = mesh(
    g,
    cached('s' + n, () => new T.SphereGeometry(1, n, Math.ceil(n * 0.65))),
    c,
    x,
    y,
    z,
  );
  o.scale.set(w, h, d);
  return o;
}
export function cyl(g, c, x, y, z, top, bottom, h, n = 12) {
  const ratio = +(top / bottom).toFixed(3);
  const o = mesh(
    g,
    cached('pipe' + n + ':' + ratio, () => new T.CylinderGeometry(ratio, 1, 1, n)),
    c,
    x,
    y,
    z,
  );
  o.scale.set(bottom, h, bottom);
  return o;
}
export function beam(g, c, a, b, r, s = r, n = 10) {
  const dir = new T.Vector3(...b).sub(new T.Vector3(...a));
  const o = cyl(g, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, s, r, dir.length(), n);
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
  return o;
}
export function ring(g, c, x, y, z, r, t) {
  const o = mesh(
    g,
    cached('ring' + t / r, () => new T.TorusGeometry(1, t / r, 6, 28)),
    c,
    x,
    y,
    z,
  );
  o.scale.setScalar(r);
  return o;
}
export function bounds(x, z, w, d, h = 4) {
  return new T.Box3(new T.Vector3(x - w / 2, 0, z - d / 2), new T.Vector3(x + w / 2, h, z + d / 2));
}
export function texture(w, h, draw) {
  const a = document.createElement('canvas');
  a.width = w;
  a.height = h;
  draw(a.getContext('2d'), w, h);
  const map = new T.CanvasTexture(a);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}
let shade;
export function contact(g, x, z, w, d, y = 0.015) {
  if (!shade)
    shade = new T.MeshBasicMaterial({
      map: texture(64, 64, (ctx) => {
        const a = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        a.addColorStop(0, '#53241088');
        a.addColorStop(0.46, '#59260c52');
        a.addColorStop(1, '#59260c00');
        ctx.fillStyle = a;
        ctx.fillRect(0, 0, 64, 64);
      }),
      transparent: true,
      depthWrite: false,
    });
  const o = mesh(
    g,
    cached('ao', () => new T.PlaneGeometry()),
    shade,
    x,
    y,
    z,
  );
  o.scale.set(w, d, 1);
  o.rotation.x = -pi / 2;
  o.castShadow = o.receiveShadow = false;
  return o;
}

// Batch identical shapes in the local space of each independently moving part.
// Each cottage or tree can still be culled separately when the camera passes it.
const matte = new T.MeshLambertMaterial();
const tinted = new T.MeshLambertMaterial({ vertexColors: true });
export function batch(root) {
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert(),
    groups = new Map();
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    const mat = o.material,
      m = o.geometry.attributes.color
        ? tinted
        : mat.isMeshLambertMaterial &&
            !mat.map &&
            !mat.vertexColors &&
            !mat.emissive.getHex() &&
            mat.side === T.FrontSide
          ? matte
          : mat;
    const key = [o.geometry.id, m.id, +o.castShadow, +o.receiveShadow].join(':');
    if (!groups.has(key)) groups.set(key, { m, parts: [] });
    groups.get(key).parts.push(o);
  });
  for (const { m, parts } of groups.values()) {
    if (parts.length < 2) continue;
    const first = parts[0],
      ins = new T.InstancedMesh(first.geometry, m, parts.length);
    ins.castShadow = first.castShadow;
    ins.receiveShadow = first.receiveShadow;
    parts.forEach((o, i) => {
      ins.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
      if (m === matte || m === tinted) ins.setColorAt(i, o.material.color);
      o.removeFromParent();
    });
    root.add(ins);
  }
  return root;
}
export function fence(g, x, z, length, n, y = 0, yaw = 0) {
  const f = group(g, x, y, z);
  f.rotation.y = yaw;
  for (let j = 0; j <= n; j++) {
    const u = length * (j / n - 0.5);
    box(f, 0xb1753a, u, 0.41, 0, 0.175, 0.82, 0.18, 0.025);
    box(f, 0xe5a857, u, 0.79, 0, 0.199, 0.08, 0.2, 0.022);
    for (const v of [0.32, 0.62]) ball(f, 0x805132, u, v, 0.1, 0.026, 0.026, 0.015, 6);
  }
  for (const v of [0.32, 0.62]) box(f, 0xd78d41, 0, v, -0.06, length + 0.26, 0.11, 0.12, 0.02);
  return f;
}
