import * as T from 'three';
import {
  pi,
  sin,
  cos,
  mesh,
  group,
  batch,
  ball,
  beam,
  box,
  cyl,
  ring,
  bounds,
  contact,
  rng,
  pick,
  texture,
} from './Kit.js';
import { patch, sprig } from './Botany.js';

const rand = rng(834),
  beamTint = 0xa26334,
  honey = 0xdb9040,
  oak = 0xb87438,
  cream = 0xffcb78;
const glaze = [0x406b68, 0x466d70, 0x527c74, 0x50736c, 0x49686b];
const straw = [0xd58538, 0xe79a38, 0xf4ac47, 0xed9b47];
const berry = [0xa94c43, 0xbb5e54, 0xc86659];
const lamp = new T.MeshLambertMaterial({ color: 0xffc24b, emissive: 0xffab42, emissiveIntensity: 0.77 });
const glow = new T.SpriteMaterial({
  map: texture(128, 128, (c) => {
    const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, '#ffcd65c9');
    gr.addColorStop(0.35, '#ffae3859');
    gr.addColorStop(1, '#ff8f0000');
    c.fillStyle = gr;
    c.fillRect(0, 0, 128, 128);
  }),
  blending: T.AdditiveBlending,
  depthWrite: false,
});
function light(g, x, y, z, r) {
  const o = new T.Sprite(glow);
  o.scale.set(r, r, 1);
  o.position.set(x, y, z);
  g.add(o);
}
function windowPane(g, x, y, z, w, h, lit) {
  const f = group(g, x, y, z);
  box(f, beamTint, 0, 0, 0.045, w + 0.18, h + 0.18, 0.13, 0.04);
  box(f, lit ? lamp : 0x72868a, 0, 0, 0.123, w, h, 0.05);
  for (const i of [-1, 1]) {
    box(f, honey, (i * w) / 2, 0, 0.165, 0.063, h + 0.1, 0.065);
    box(f, honey, 0, (i * h) / 2, 0.16, w, 0.065, 0.06);
  }
  for (const dy of [-1, 1]) box(f, oak, 0, (h * dy) / 6, 0.172, w, 0.045, 0.064);
  box(f, oak, 0, 0, 0.17, 0.054, h, 0.06);
  box(f, oak, 0, -h / 2 - 0.08, 0.17, w + 0.38, 0.135, 0.315, 0.03);
  box(f, honey, 0, h / 2 + 0.13, 0.155, w + 0.26, 0.145, 0.27, 0.032);
  if (lit) light(f, 0, 0, 0.28, w * 2.1);
}
function doorway(g, y, z) {
  const door = group(g, 0, y, z);
  box(door, 0x995629, 0, 1.02, 0.03, 1.72, 2.2, 0.22, 0.075);
  for (const i of [-1, 1]) {
    box(door, 0xe19a48, i * 0.379, 1, 0.16, 0.733, 2, 0.082, 0.035);
    for (let k = 0; k < 4; k++)
      box(door, 0xf3b85d, i * (0.114 + k * 0.174), 0.39, 0.21, 0.164, 0.68, 0.026, 0.009);
    box(door, oak, i * 0.38, 1.36, 0.219, 0.674, 1.11, 0.048, 0.025);
    box(door, lamp, i * 0.38, 1.36, 0.25, 0.575, 0.983, 0.04, 0.018);
    for (const h of [0.85, 1.35, 1.86]) box(door, honey, i * 0.38, h, 0.288, 0.642, 0.052, 0.055, 0.013);
    box(door, honey, i * 0.38, 1.36, 0.285, 0.04, 1, 0.049);
    box(door, oak, i * 0.92, 1.07, 0.16, 0.24, 2.23, 0.34, 0.03);
    for (const h of [0.165, 2.09]) box(door, honey, i * 0.92, h, 0.16, 0.32, 0.24, 0.445, 0.032);
    cyl(door, 0x64452b, i * 0.122, 0.94, 0.34, 0.043, 0.043, 0.23);
    ball(door, 0xffca69, i * 0.122, 1.055, 0.34, 0.056);
  }
  box(door, honey, 0, 2.29, 0.18, 2.34, 0.19, 0.52, 0.03);
  light(door, 0, 1.56, 0.49, 3.95);
}
// One reusable shingle with a rounded lower edge.
const tile = new T.Shape();
tile.moveTo(-0.5, -0.35);
tile.quadraticCurveTo(-0.5, -0.5, -0.3, -0.5);
tile.lineTo(0.3, -0.5);
tile.quadraticCurveTo(0.5, -0.5, 0.5, -0.35);
tile.lineTo(0.5, 0.5);
tile.lineTo(-0.5, 0.5);
tile.closePath();
const shingle = new T.ExtrudeGeometry(tile, { depth: 1, bevelEnabled: false, curveSegments: 3 });
shingle.translate(0, 0, -0.5);
shingle.rotateX(-pi / 2);
// Tile courses follow the slope down to a flared eave. Ridge caps run along local X.
function roof(g, y, w, d, h, tiles, rows) {
  const r = group(g, 0, y, 0),
    n = Math.ceil(w / 0.48),
    step = w / n;
  const pitch = Math.atan2(h, d * 0.5),
    slope = Math.hypot(d * 0.5, h);
  for (const side of [-1, 1]) {
    const panel = group(r, 0, h, 0);
    panel.rotation.x = pitch * side;
    box(panel, beamTint, 0, -0.105, side * slope * 0.5, w + 0.07, 0.21, slope + 0.04, 0.04);
    const dy = slope / rows;
    for (let k = 0; k < rows; k++) {
      for (let j = 0; j < n; j++) {
        const o = mesh(
          panel,
          shingle,
          pick(rand, tiles),
          (j + 0.5 - n / 2) * step,
          0.058,
          side * dy * (k + 0.5),
        );
        o.scale.set(step * 0.995, 0.116, dy + 0.103);
        o.rotation.x = -side * 0.12;
        if (side < 0) o.rotation.y = pi;
      }
    }
    box(panel, 0x744630, 0, -0.105, side * slope, w + 0.12, 0.145, 0.116, 0.025);
    for (const x of [-1, 1])
      box(panel, oak, x * w * 0.5, -0.082, side * slope * 0.5, 0.15, 0.244, slope + 0.23, 0.038);
  }
  beam(r, tiles[1], [-w * 0.5 - 0.12, h + 0.075, 0], [w * 0.5 + 0.12, h + 0.075, 0], 0.134);
  for (let i = 0; i <= n; i++)
    beam(
      r,
      tiles[0],
      [i * step - w * 0.5 - 0.028, h + 0.074, 0],
      [i * step - w * 0.5 + 0.028, h + 0.074, 0],
      0.148,
    );
  // Timber gable ends.
  for (const side of [-1, 1]) {
    const face = new T.Shape();
    face.moveTo(-d * 0.5, -0.13);
    face.lineTo(d * 0.5, -0.13);
    face.lineTo(0, h);
    face.closePath();
    mesh(r, new T.ShapeGeometry(face), 0xf2b862, side * (w * 0.5 - 0.25), 0, 0).rotation.y = (side * pi) / 2;
    box(r, oak, side * (w * 0.5 - 0.24), h * 0.43, 0, 0.13, h, 0.14);
  }
}
export const HOMES = [
  {
    key: 'about',
    name: '关于我',
    x: 0.86,
    z: -6.4,
    w: 6.38,
    d: 4.7,
    base: 0.81,
    h: 2.6,
    rise: 1.79,
    tiles: glaze,
  },
  {
    key: 'research',
    name: '研究与学习',
    x: -3.93,
    z: -4.55,
    w: 2.56,
    d: 3.45,
    base: 0.14,
    h: 2.7,
    rise: 1.05,
    tiles: glaze,
  },
  {
    key: 'projects',
    name: '项目工坊',
    x: 7.67,
    z: -5,
    w: 3.25,
    d: 3.6,
    base: 0.16,
    h: 2.22,
    rise: 1.29,
    tiles: straw,
  },
  {
    key: 'gallery',
    name: '灵感画廊',
    x: -13.2,
    z: -1.4,
    w: 3.82,
    d: 3.64,
    base: 0.16,
    h: 2.36,
    rise: 1.33,
    tiles: berry,
  },
  {
    key: 'skills',
    name: '技能花园',
    x: 11.65,
    z: 9.48,
    w: 3.6,
    d: 3.86,
    base: 0.16,
    h: 2.38,
    rise: 1.42,
    tiles: glaze,
  },
];
export class Village {
  constructor() {
    this.group = group();
    this.colliders = [];
    this.occluders = [];
    for (const home of HOMES) this.cottage(home);
    const g = group(this.group);
    for (let i = 0; i < 6; i++) {
      box(
        g,
        i % 2 ? 0xefbc80 : 0xf2c589,
        0.86,
        0.135 * (i + 1) - 0.086,
        -3.885 - 0.39 * i - (i === 5 ? 0.18 : 0),
        3.04,
        0.172,
        i === 5 ? 0.79 : 0.43,
        0.05,
      );
      for (const s of [-1, 1]) {
        const x = 0.86 + s * 1.91;
        box(g, 0xbc804c, x, 0.06 * i, -3.915 - 0.45 * i, 0.81, 0.158 * i + 0.15, 0.52, 0.051);
        box(g, 0xaaca53, x, 0.136 * i + 0.137, -3.915 - 0.45 * i, 0.84, 0.15, 0.53, 0.065);
        if (i % 2 === 1) patch(g, x, -3.915 - 0.45 * i, 0.65, 5, 0.136 * i + 0.19);
      }
    }
    for (const s of [-1, 1]) this.colliders.push(bounds(0.86 + s * 1.91, -5.12, 0.77, 2.67, 1));
    batch(g);
  }
  cottage(home) {
    const { x, z, w, d, base, h, rise, tiles, key } = home,
      big = key === 'about';
    const f = group(this.group, x, base, z),
      g = group(f, 0, 0, -d / 2);
    contact(f, 0, -d / 2, w + 2, d + 2, -base + 0.016);
    box(g, 0xb0754d, 0, -base / 2, 0, w + 0.35, base + 0.05, d + 0.36, 0.09);
    box(g, 0xeab679, 0, -0.075, 0, w + 0.5, 0.17, d + 0.44, 0.055);
    box(g, 0xc7864e, 0, h / 2, 0, w, h, d);
    const count = Math.ceil(w / 0.335);
    for (let j = 0; j < count; j++) {
      const u = ((j + 0.5 - count / 2) * w) / count;
      const plank = pick(rand, [0xf4b65d, 0xeaa75a, 0xf3bc72, 0xf6bf73]);
      for (const k of [-1, 1]) {
        box(g, plank, u, h / 2, (k * d) / 2, w / count - 0.009, h, 0.079);
        if (rand() < 0.55)
          box(g, 0xd59349, u + 0.059, rand() * (h - 0.6) + 0.35, k * (d / 2 + 0.043), 0.014, 0.44, 0.01);
      }
    }
    for (const i of [-1, 1]) {
      for (let j = 0; j < 9; j++)
        box(g, 0xe4a658, (i * w) / 2, ((j + 0.5) * h) / 9, 0, 0.047, h / 9 - 0.015, d);
      for (const k of [-1, 1]) {
        box(g, oak, (i * w) / 2, h / 2, (k * d) / 2, 0.2, h + 0.08, 0.22, 0.028);
        box(g, beamTint, (i * w) / 2, 0.21, (k * d) / 2, 0.26, 0.42, 0.29, 0.03);
        box(g, beamTint, 0, h - 0.14, k * (d / 2 + 0.065), w + 0.38, 0.175, 0.227);
      }
      const side = group(g, (i * w) / 2, 0, 0);
      side.rotation.y = (i * pi) / 2;
      windowPane(side, 0, 1.29, 0, 0.86, 1, true);
      const back = group(g, i * w * 0.28, 0, -d / 2);
      back.rotation.y = pi;
      windowPane(back, 0, 1.26, 0, 0.76, 0.92, false);
    }
    if (big) {
      doorway(f, 0, 0);
      for (const s of [-1, 1]) {
        windowPane(f, s * 2.08, 1.38, 0, 0.92, 1.03, s === 1);
        box(f, oak, s * 2.08, 0.59, 0.285, 1.3, 0.29, 0.46, 0.047);
        for (let n = 0; n < 6; n++) sprig(f, s * 2.08 + (n - 2.5) * 0.19, 0.73, 0.34, 0.46);
        for (let n = 0; n < 3; n++)
          beam(f, oak, [s * (1.1 + 0.85 * n), h - 0.55, 0.08], [s * (1.1 + 0.85 * n), h - 0.11, 0.61], 0.07);
        box(f, 0xb17342, s * 2.46, h + 0.64, -1.24, 0.48, 1.62, 0.57, 0.03);
        box(f, cream, s * 2.46, h + 1.47, -1.24, 0.65, 0.18, 0.77, 0.05);
        box(f, 0x75432e, s * 2.46, h + 1.57, -1.24, 0.39, 0.041, 0.49);
        patch(f, s * 1.37, 0.3, 0.87, 5, 0.02);
      }
    } else {
      const entry = group(f);
      entry.scale.setScalar(0.69);
      doorway(entry, 0, 0);
      for (const s of [-1, 1]) {
        windowPane(f, s * (w * 0.25 + 0.31), 0.96, 0, w * 0.157, 0.7, s === -1);
        patch(f, s * (w * 0.5 - 0.13), 0.3, 0.67, 4, -base);
      }
      box(f, oak, 0, 1.62, 0.02, w + 0.23, 0.142, 0.24, 0.03);
    }
    roof(g, h, w + 0.74, d + 0.97, rise, tiles, big ? 7 : 5);
    const dormer = group(f, 0, h - 0.025, -0.35);
    dormer.rotation.y = pi / 2;
    roof(dormer, 0, 2.24, big ? 4.38 : 2.25, big ? 1.62 : 0.89, big ? straw : tiles, 4);
    const wy = h + (big ? 0.56 : 0.27);
    cyl(f, lamp, 0, wy, 0.55, big ? 0.37 : 0.22, big ? 0.37 : 0.22, 0.118, 24).rotation.x = pi / 2;
    ring(f, oak, 0, wy, 0.62, big ? 0.37 : 0.22, 0.065);
    for (const i of [0, 1])
      box(f, honey, 0, wy, 0.64, big ? 0.71 : 0.41, 0.046, 0.04).rotation.z = (i * pi) / 2;
    if (!big && h > 2.5) windowPane(f, 0, 2.09, 0, 0.54, 0.48, false);
    const col = bounds(x, z - d / 2, w + 0.2, d + 0.56, h + rise + base);
    this.colliders.push(col);
    this.occluders.push({ node: f, col });
    batch(f);
  }
}
