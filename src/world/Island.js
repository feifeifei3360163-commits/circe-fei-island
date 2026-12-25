import * as T from 'three';
import { rng, pick, pi, sin, cos, group, ball, texture, batch } from './Kit.js';
export const BRIDGE = { x: -3.48, z: 3.85 };
const smooth = (t) => Math.max(0, Math.min(1, t)) ** 2 * (3 - 2 * Math.max(0, Math.min(1, t)));
export function stream(z) {
  const x =
    BRIDGE.x - 4.15 * (1 - smooth((z + 3.1) / 6.15)) + 0.45 * sin((z - 4.85) * 0.6) * smooth(z - 4.85);
  const r = 1.04 + 0.64 * Math.exp(-((z + 1.6) ** 2) / 3) + 0.07 * sin(z * 2.6);
  return { x, r };
}
export function elevation(x, z) {
  const u = Math.abs(x - BRIDGE.x);
  if (Math.abs(z - BRIDGE.z) < 0.99 && u < 1.74) return 0.08 + 0.4 * (1 - (u / 1.74) ** 2);
  if (Math.abs(x - 0.86) < 1.52 && z > -6.8 && z < -3.69)
    return Math.min(0.81, 0.135 * Math.ceil((-3.69 - z) / 0.39));
  return 0;
}

function lawn() {
  const rand = rng(888);
  return texture(2048, 2048, (c, w) => {
    c.fillStyle = '#a4d353';
    c.fillRect(0, 0, w, w);
    c.scale(w / 50, w / 50);
    c.translate(25, 25);
    for (let i = 0; i < 2800; i++) {
      const x = rand() * 50 - 25,
        z = rand() * 50 - 25;
      const a = c.createRadialGradient(x, z, 0, x, z, 1.65);
      a.addColorStop(0, pick(rand, ['#e5ed694f', '#4d9b3854', '#f6dc6660']));
      a.addColorStop(1, '#f5d85a00');
      c.fillStyle = a;
      c.fillRect(x - 1.65, z - 1.65, 3.3, 3.3);
    }
    // Broad paths are painted in world coordinates, so paving joins at crossings.
    const path = new Path2D();
    path.moveTo(0, 21);
    path.bezierCurveTo(3, 12, -1.7, 5, 0.86, -3.7);
    path.lineTo(0.86, -7);
    path.moveTo(-19, 4);
    path.lineTo(-4.5, 3.82);
    path.bezierCurveTo(1, 0.7, 6, 3.6, 13.5, 3.5);
    path.moveTo(-3.7, -5);
    path.lineTo(-3.7, -0.8);
    path.lineTo(0.22, 0.4);
    path.moveTo(8, -6);
    path.lineTo(7.3, 2.7);
    path.moveTo(-12, 4);
    path.lineTo(-12, -2);
    path.moveTo(-0.1, 11);
    path.lineTo(10.5, 11);
    path.lineTo(13.5, 3.5);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = '#bacc57';
    c.lineWidth = 2.14;
    c.stroke(path);
    c.strokeStyle = '#deac78';
    c.lineWidth = 1.99;
    c.stroke(path);
    for (let j = -29; j < 34; j++)
      for (let i = -28; i < 27; i++) {
        const x = i * 0.78 + (j % 2) * 0.31,
          z = j * 0.64;
        if (!c.isPointInStroke(path, ((x + 25.38) * w) / 50, ((z + 25.32) * w) / 50)) continue;
        c.fillStyle = pick(rand, ['#f2c48b', '#f7c28f', '#f4bf80', '#f6c384', '#f7c689']);
        c.beginPath();
        c.roundRect(x, z, 0.76, 0.627, 0.065 + rand() * 0.07);
        c.fill();
      }
    for (let j = 0; j < 41000; j++) {
      let x = rand() * 50 - 25,
        z = rand() * 50 - 25;
      c.fillStyle = pick(rand, ['#ffe7a83f', '#91762d18', '#fffca642']);
      c.beginPath();
      c.ellipse(x, z, rand() * 0.065 + 0.012, 0.028, rand() * pi, 0, pi * 2);
      c.fill();
    }
  });
}
function land(root) {
  const coords = [],
    uv = [],
    idx = [],
    colors = [];
  const rand = rng(8);
  const color = new T.Color();
  for (let j = 0; j <= 320; j++) {
    const z = -24 + j * 0.15,
      { x, r } = stream(z),
      a = x - r,
      b = x + r;
    const left = -24 + Math.max(0, Math.abs(z) - 12) * 0.68 + sin(z * 2) * 0.23;
    const right = -left;
    const row = [
      [left - 0.3, -0.6],
      [left, 0],
      [a - 0.12, 0],
      [a, -0.05],
      [a + 0.12, -0.55],
      [b - 0.12, -0.55],
      [b, -0.05],
      [b + 0.12, 0],
      [right, 0],
      [right + 0.3, -0.6],
    ];
    row.forEach(([u, h], i) => {
      const e = Math.max(0, (Math.abs(z) - 23) * 0.8);
      coords.push(u, h - e, z);
      uv.push(0.5 + u / 50, 0.5 - z / 50);
      const side = h < 0;
      color.set(side ? 0xb57366 : 0xffffff);
      color.multiplyScalar(side ? 0.7 + rand() * 0.3 : 1);
      colors.push(color.r, color.g, color.b);
      const k = coords.length / 3 - 1;
      if (i && j) idx.push(k - 11, k - 1, k, k - 11, k, k - 10);
    });
  }
  const geo = new T.BufferGeometry();
  for (const [key, vals, size] of [
    ['position', coords, 3],
    ['uv', uv, 2],
    ['color', colors, 3],
  ])
    geo.setAttribute(key, new T.Float32BufferAttribute(vals, size));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const m = new T.Mesh(geo, new T.MeshLambertMaterial({ map: lawn(), vertexColors: true }));
  m.receiveShadow = true;
  root.add(m);
}
export class Island {
  constructor() {
    this.group = group();
    this.boundaryRadius = 20;
    this.colliders = [];
    land(this.group);
    const sky = texture(4, 512, (c, w, h) => {
      const a = c.createLinearGradient(0, 0, 0, h);
      for (const [k, v] of [
        [0, '#559cfa'],
        [0.405, '#609ffd'],
        [0.49, '#8dbbfd'],
        [0.506, '#fce2ce'],
        [0.58, '#ffbe92'],
        [1, '#92e8fe'],
      ])
        a.addColorStop(k, v);
      c.fillStyle = a;
      c.fillRect(0, 0, w, h);
    });
    const dome = new T.Mesh(
      new T.SphereGeometry(114, 48, 48),
      new T.MeshBasicMaterial({ map: sky, side: T.BackSide, fog: false, depthWrite: false }),
    );
    dome.renderOrder = -10;
    this.group.add(dome);
    this.sky = dome;
    const rand = rng(56),
      clouds = group(this.group);
    for (let j = 0; j < 25; j++) {
      const x = 41 * sin(j * 2.4),
        z = 41 * cos(j * 2.4),
        y = 4.6 + rand() * 4;
      for (let i = 0; i < 6; i++) {
        const puff = ball(
          clouds,
          0xffeee9,
          x + cos(j * 2.4) * i * 1.12,
          y + 0.4 * rand(),
          z - sin(j * 2.4) * i * 1.12,
          1.85,
          0.5 + rand() * 0.65,
          1.5,
          7,
        );
        puff.castShadow = false;
      }
    }
    batch(clouds);
  }
  addLighting(scene) {
    scene.fog = new T.FogExp2(0xffdfcf, 0.018);
    scene.add(new T.HemisphereLight(0xfff9f9, 0xffcdc1, 2.09));
    const sun = new T.DirectionalLight(0xffe4cc, 1.73);
    sun.position.set(13, 21, 13);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -19, right: 19, bottom: -19, top: 19, near: 0.5, far: 65 });
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.normalBias = 0.026;
    sun.shadow.bias = -0.00025;
    scene.add(sun, sun.target);
    const bounce = new T.DirectionalLight(0xffeded, 0.55);
    bounce.position.set(-4, 6, -8);
    scene.add(bounce);
  }
}
