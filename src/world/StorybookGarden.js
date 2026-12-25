import * as T from 'three';
import { group, ball, batch, box, bounds, contact, pi, rng, sin, cos, pick, fence, cyl } from './Kit.js';
import { tree, patch, sprig, flower, flowers } from './Botany.js';
import { stream } from './Island.js';

export class StorybookGarden {
  constructor() {
    this.group = group();
    this.occluders = [];
    this.colliders = [];
    const r = rng(457);
    const beds = group(this.group);
    // Scale, tree type, terrace height, and close-up blossom density.
    const trees = [
      [2.76, 3.12, 0.954, 1, 0, 1],
      [-9.17, -5.72, 1.21, 1, 2.19],
      [-5.72, -6.36, 1.04, 1, 2.19],
      [-11.78, -5.05, 1.24, 0, 2.19],
      [-9.32, -0.35, 1.42, 0],
      [-7.66, 1.4, 0.79, 1],
      [5.59, -4.9, 1.02, 0],
      [10.96, -5.44, 1.61, 0],
      [9, -9.78, 1.14, 1],
      [4.3, -10.86, 1.59, 1],
      [-3.13, -10.65, 1.96, 0],
      [-0.4, -12.27, 1.9, 1],
      [-6.39, 5.81, 0.73, 0],
      [-10.4, 7.41, 1.25, 1],
      [-14.43, 5.96, 1.3, 0],
      [7.6, 7.72, 0.92, 1],
      [5.5, 10.13, 1.32, 0],
      [-7.4, 11.45, 1.31, 0],
      [15, -7.8, 1.51, 1],
      [15.65, 7.63, 1.1, 1],
      [-13.65, -9.8, 1.73, 1],
    ];
    for (const [x, z, s, p, y = 0, detail] of trees) {
      const node = tree(this.group, x, z, s, p, y, detail);
      this.occluders.push({ node, col: bounds(x, z, s * 1.6, s * 1.6, y + 3.06 * s) });
      this.colliders.push(bounds(x, z, s * 0.53, s * 0.53));
      patch(beds, x - 0.47 * s, z + 0.38 * s, 0.6 * s, 4, y);
    }
    const horizon = group(this.group);
    for (let i = 0; i < 47; i++) {
      const a = i * 2.4,
        b = 22 + r() * 5,
        x = sin(a) * b,
        z = cos(a) * b;
      const h = 2.7 + r() * 3.7;
      ball(horizon, pick(r, [0x8abb65, 0x7da777, 0xaaca70]), x, -0.29, z, 3.8, h * 0.52, 3.45);
      cyl(horizon, 0xad7546, x, h * 0.5, z, 0.15, 0.39, h, 8);
      for (let j = 0; j < 4; j++)
        cyl(
          horizon,
          [0x387b55, 0x498d58, 0x619948, 0x94bc4a][j],
          x,
          h * (0.36 + j * 0.164),
          z,
          0.065,
          h * (0.316 - j * 0.052),
          h * 0.42,
          10,
        );
    }
    batch(horizon);
    for (const [x, z, s, n] of [
      [1.67, 5.67, 1.06, 8],
      [2.59, 5.39, 0.86, 6],
      [3.45, 4.78, 1.06, 8],
      [1.64, 3.76, 0.54, 5],
      [-1.48, 6.92, 0.99, 5],
      [-1.62, 5.33, 0.65, 5],
      [-1.65, 1.78, 0.78, 5],
      [-2.52, 1.26, 0.47, 4],
      [-5.87, 2.39, 0.87, 8],
      [-6.8, 1.66, 0.91, 6],
      [-8.18, 2.48, 0.74, 7],
      [-5.35, -2.25, 0.6, 6],
      [3.34, -3.68, 1.18, 7],
      [4.32, -2.7, 0.88, 6],
      [6.11, -3.11, 0.87, 6],
      [-1.44, -3.38, 0.91, 7],
      [-3.18, -2.78, 0.7, 4],
      [-2.32, -1.84, 0.75, 7],
      [4.3, 1.1, 0.91, 4],
      [10, 2.82, 1.16, 6],
      [12.7, 5.2, 0.79, 5],
      [-10, 5.52, 0.86, 6],
      [-14.5, 2.7, 1.14, 8],
      [3.36, 8.07, 1, 6],
    ])
      patch(beds, x, z, s, n);
    for (const [x, z, len, n] of [
      [-2.41, 0.23, 2.48, 4],
      [3.36, 5.68, 1.86, 3],
      [4.5, -1.17, 2.25, 3],
      [-12, 6.45, 3.8, 5],
      [6.84, 9.64, 3.65, 5],
      [-7.84, 7.65, 2.14, 3],
    ]) {
      fence(beds, x, z, len, n);
      this.colliders.push(bounds(x, z, len + 0.1, 0.14, 0.84));
    }
    for (let i = 0; i < 1350; i++) {
      const x = r() * 24 - 12,
        z = r() * 19 - 7;
      const { x: a, r: width } = stream(z);
      if (Math.abs(x - a) < width + 0.18 || Math.abs(x - 0.2) < 1.17 || Math.abs(z - 3.5) < 0.95 || z < -3.93)
        continue;
      if (i % 3 === 0) {
        flower(beds, x, 0.042, z, 0.032 + r() * 0.045, pick(r, flowers), new T.Vector3(0.16, 1, 0.31), true);
      } else {
        const blade = ball(
          beds,
          pick(r, [0xa8c64a, 0xc6d650, 0x95bd48, 0xbacf44]),
          x,
          0.016,
          z,
          0.031,
          0.028 + 0.026 * r(),
          0.017,
          5,
        );
        blade.rotation.z = r() * 1.72 - 0.86;
        blade.castShadow = false;
      }
    }
    // Fallen petals near the hero tree and over the lane.
    for (let i = 0; i < 96; i++) {
      const x = 2.63 + (r() - 0.5) * 5,
        z = 3.21 + (r() - 0.5) * 4.3;
      ball(beds, pick(r, [0xffccc5, 0xffa6aa, 0xffe0cc]), x, 0.017, z, 0.042, 0.01, 0.026, 6).rotation.y = i;
    }
    batch(beds);
  }
}
