import * as T from 'three';
import { pi, sin, cos, rng, pick, group, mesh, ball, beam, contact, batch } from './Kit.js';

const rand = rng(24),
  front = new T.Vector3(0, 0, 1);
const pink = [0xff919e, 0xffa2af, 0xffb2bd, 0xffcfda, 0xffe8e5, 0xffbfd0];
export const flowers = [0xfff9de, 0xfff3d8, 0xffcc57, 0xff9ba4, 0xffbed3, 0xffdc80];
const leafTints = [0x6aab3d, 0x97be41, 0x58933b, 0xb3cf47, 0x7cac34];

// A cupped corolla. Individual petals curve outwards and have a recessed base.
function bloomGeometry(count) {
  const p = [],
    indices = [],
    colors = [];
  for (let i = 0; i < count; i++) {
    const a = (i * 2 * pi) / count,
      base = p.length / 3;
    for (const [x, y, z] of [
      [0, 0.58, 0.216],
      [0, 0.055, 0],
      [0.211, 0.32, 0.06],
      [0.289, 0.65, 0.117],
      [0.222, 0.896, 0.19],
      [0, 1, 0.234],
      [-0.222, 0.896, 0.19],
      [-0.289, 0.65, 0.117],
      [-0.211, 0.32, 0.06],
    ]) {
      colors.push(1, 0.58 + 0.42 * y, 0.66 + 0.34 * y);
      p.push(x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z);
    }
    for (let j = 1; j <= 8; j++) indices.push(base, base + j, base + (j % 8) + 1);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
const daisy = bloomGeometry(8),
  cherry = bloomGeometry(6),
  disc = new T.CircleGeometry(1, 8);
export function flower(g, x, y, z, size, c, normal = new T.Vector3(0, 0.6, 1), sakura = false) {
  normal.normalize();
  const o = mesh(g, sakura ? cherry : daisy, c, x, y, z);
  o.quaternion.setFromUnitVectors(front, normal);
  o.rotateZ(rand() * pi);
  o.scale.setScalar(size);
  o.castShadow = false;
  o.receiveShadow = false;
  const heart = mesh(g, disc, 0xffba32, x, y, z);
  heart.position.addScaledVector(normal, size * 0.228);
  heart.quaternion.copy(o.quaternion);
  heart.scale.setScalar(size * 0.19);
  heart.castShadow = false;
  heart.receiveShadow = false;
  return o;
}
export function sprig(g, x, y, z, s = 1, c = pick(rand, flowers)) {
  const h = (0.42 + rand() * 0.4) * s,
    dx = (rand() - 0.5) * 0.26 * s;
  beam(g, 0x77a036, [x, y, z], [x + dx, y + h, z], 0.018 * s, 0.014 * s, 5).castShadow = false;
  for (const i of [-1, 1]) {
    const leaf = ball(
      g,
      pick(rand, leafTints),
      x + i * 0.094 * s,
      y + h * (0.38 + i * 0.13),
      z,
      0.15 * s,
      0.05 * s,
      0.082 * s,
      6,
    );
    leaf.rotation.z = 0.55 * i;
    leaf.rotation.y = 0.5 * i;
    leaf.castShadow = false;
  }
  flower(g, x + dx, y + h, z, (0.16 + 0.066 * rand()) * s, c, new T.Vector3(dx * 3, 0.35 + rand() * 0.85, 1));
}
export function patch(g, x, z, s = 1, n = 6, y = 0, c = null) {
  contact(g, x, z, 1.9 * s, 1.15 * s, y + 0.014);
  for (let j = 0; j < n; j++) {
    const t = j * 2.4,
      r = Math.sqrt(j / n) * s;
    sprig(
      g,
      x + 0.75 * cos(t) * r,
      y,
      z + 0.45 * sin(t) * r,
      s * (0.56 + rand() * 0.63),
      c || pick(rand, flowers),
    );
  }
  for (let j = 0; j < 7; j++) {
    const t = j * 2.4;
    const leaf = ball(
      g,
      pick(rand, leafTints),
      x + cos(t) * s * 0.35,
      y + 0.105 * s,
      z + sin(t) * s * 0.22,
      0.24 * s,
      0.105 * s,
      0.14 * s,
      7,
    );
    leaf.rotation.y = -t;
    leaf.rotation.z = 0.37;
  }
}

// Give each branch its own cluster, with flowers oriented along the surface normals.
function cluster(g, x, y, z, r, sakura, dense) {
  const h = r * (0.68 + rand() * 0.11);
  const core = ball(g, sakura ? 0xff929d : 0x64912f, x, y, z, r * 0.925, h * 0.93, r * 0.934, 10);
  core.receiveShadow = false;
  const n = sakura ? (dense ? 42 : 27) : dense ? 41 : 28;
  for (let i = 0; i < n; i++) {
    const u = 1 - (2 * (i + 0.5)) / n,
      theta = i * 2.4,
      q = Math.sqrt(1 - u * u);
    const normal = new T.Vector3(cos(theta) * q, u, sin(theta) * q);
    const dist = 0.95 + rand() * 0.095;
    const a = x + r * normal.x * dist,
      b = y + h * u * dist,
      d = z + r * normal.z * dist;
    if (sakura) {
      const col = pick(rand, u < -0.45 ? pink.slice(0, 3) : pink);
      if (normal.z > 0.35) normal.lerp(front, 0.55).normalize();
      flower(g, a, b, d, r * (dense ? 0.438 + rand() * 0.068 : 0.465 + rand() * 0.146), col, normal, true);
    } else {
      const o = ball(g, pick(rand, leafTints), a, b, d, r * 0.27, r * 0.357, r * 0.097, 5);
      o.quaternion.setFromUnitVectors(front, normal);
      o.rotateZ((rand() - 0.5) * 1.3);
      o.rotateX(-0.35);
      o.castShadow = false;
    }
  }
}
export function tree(root, x, z, s, sakura = true, y = 0, dense = false) {
  const g = group(root, x, y, z);
  g.scale.setScalar(s);
  g.rotation.y = rand() * 0.56 - 0.28;
  const wood = 0x96603b;
  contact(g, 0, 0, 2.35, 1.65);
  for (let j = 0; j < 7; j++) {
    const a = (2 * pi * j) / 7;
    beam(g, wood, [0, 0.32, 0], [cos(a) * 0.53, 0.022, sin(a) * 0.53], 0.21, 0.059, 8);
  }
  beam(g, wood, [0, -0.035, 0], [-0.056, 0.68, 0], 0.295, 0.21);
  beam(g, wood, [-0.056, 0.61, 0], [0.02, 1.78, 0], 0.211, 0.143);
  const tilt = rand() * 0.22;
  for (let j = 0; j < 5; j++) {
    const a = (j * 2 * pi) / 5 + 0.1,
      dx = 0.91 * cos(a),
      dz = 0.72 * sin(a),
      h = 1.72 + rand() * 0.19;
    beam(g, wood, [0, 0.77 + rand() * 0.35, 0], [dx * 0.83, h - 0.26, dz * 0.83], 0.15, 0.082);
    beam(g, wood, [dx * 0.83, h - 0.29, dz * 0.83], [dx, h + 0.1, dz], 0.083, 0.047);
    cluster(g, dx, h, dz, 0.54 + rand() * 0.094, sakura, dense);
  }
  cluster(g, 0, 2.04 + tilt, 0, 0.77, sakura, dense);
  batch(g);
  return g;
}
