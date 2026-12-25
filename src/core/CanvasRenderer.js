// Software renderer for browsers without WebGL 2. Draw the same meshes with
// a depth buffer. Cache stationary scenery separately from articulated actors.
import * as T from 'three';
import { stream } from '../world/Island.js';

const sunSize = 768;
const ocean = new Float32Array(256 * 256);
for (let y = 0; y < 256; y++)
  for (let x = 0; x < 256; x++) {
    ocean[x + y * 256] = 7 * Math.sin(0.09817 * x + 0.14726 * y) + 9 * Math.sin(0.02454 * x - 0.07363 * y);
  }
const vec = new T.Vector3(),
  world = new T.Matrix4(),
  normal = new T.Matrix3(),
  tint = new T.Color();
const channel = new Float32Array(4097);
for (let i = 0; i < channel.length; i++) channel[i] = 255 * Math.pow(i / 4096, 1 / 2.2);
const srgb = (v) => channel[Math.min(4096, Math.max(0, (v * 4096) | 0))];
const pack = (r, g, b) => 0xff000000 | (Math.min(255, b) << 16) | (Math.min(255, g) << 8) | Math.min(255, r);

// Barycentric interpolation of reciprocal depth and vertex illumination.
// Pixel centres and shared edges use the same rounding on adjacent triangles.
function triangles(buf, idx, out, depth, w, h, shadeOnly = false) {
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i],
      b = idx[i + 1],
      c = idx[i + 2];
    const az = buf[a + 2],
      bz = buf[b + 2],
      cz = buf[c + 2];
    if (!shadeOnly && (az <= 0 || bz <= 0 || cz <= 0)) continue;
    const ax = buf[a],
      ay = buf[a + 1],
      bx = buf[b],
      by = buf[b + 1],
      cx = buf[c],
      cy = buf[c + 1];
    const l = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
      r = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx)));
    if (l > r) continue;
    const top = Math.max(0, Math.ceil(Math.min(ay, by, cy))),
      bottom = Math.min(h - 1, Math.floor(Math.max(ay, by, cy)));
    if (top > bottom) continue;
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 0.0001) continue;
    const ux = (cy - ay) / area,
      uy = (ax - cx) / area,
      vx = (ay - by) / area,
      vy = (bx - ax) / area;
    const xx = l - ax;
    for (let y = top; y <= bottom; y++) {
      let u = xx * ux + (y - ay) * uy,
        v = xx * vx + (y - ay) * vy;
      let k = y * w + l;
      for (let x = l; x <= r; x++, u += ux, v += vx, k++) {
        const q = 1 - u - v;
        if (u < -0.0001 || v < -0.0001 || q < -0.0001) continue;
        const z = az * q + bz * u + cz * v;
        if (z <= depth[k]) continue;
        depth[k] = z;
        if (shadeOnly) continue;
        out[k] = pack(
          buf[a + 3] * q + buf[b + 3] * u + buf[c + 3] * v,
          buf[a + 4] * q + buf[b + 4] * u + buf[c + 4] * v,
          buf[a + 5] * q + buf[b + 5] * u + buf[c + 5] * v,
        );
      }
    }
  }
}
const indices = new WeakMap();
function source(o) {
  const geo = o.geometry,
    { position, normal: n, color } = geo.attributes;
  if (!indices.has(geo)) {
    const ix = geo.index?.array;
    const a = new Uint32Array(ix?.length || position.count);
    for (let j = 0; j < a.length; j++) a[j] = (ix ? ix[j] : j) * 6;
    indices.set(geo, a);
    if (!geo.boundingSphere) geo.computeBoundingSphere();
  }
  return {
    pos: position.array,
    n: n?.array,
    col: color?.array,
    idx: indices.get(geo),
    sphere: geo.boundingSphere,
  };
}
function parts(o, items) {
  if (!o.isMesh || o.material.map) return;
  const geo = source(o),
    m = o.material;
  if (m.isShaderMaterial && o.geometry.parameters.width > 100) return;
  for (let j = 0; j < (o.isInstancedMesh ? o.count : 1); j++) {
    if (o.isInstancedMesh) {
      o.getMatrixAt(j, world);
      world.premultiply(o.matrixWorld);
    } else world.copy(o.matrixWorld);
    if (o.instanceColor) o.getColorAt(j, tint);
    else tint.copy(m.color || new T.Color(0x90cbff));
    const lit = m.emissive?.r > 0.5;
    if (lit) tint.set(0xffe789);
    normal.getNormalMatrix(world);
    const { pos, n, col, idx, sphere } = geo;
    const data = new Float32Array(pos.length * 2);
    const center = sphere.center.clone().applyMatrix4(world);
    const radius = sphere.radius * world.getMaxScaleOnAxis();
    for (let a = 0, k = 0; a < pos.length; a += 3, k += 6) {
      vec.fromArray(pos, a).applyMatrix4(world);
      data[k] = vec.x;
      data[k + 1] = vec.y;
      data[k + 2] = vec.z;
      if (n) vec.fromArray(n, a).applyMatrix3(normal).normalize();
      else vec.set(0, 1, 0);
      const direct = Math.max(0, 0.458 * vec.x + 0.75 * vec.y + 0.458 * vec.z);
      const bright = lit ? 1.25 : 0.71 + vec.y * 0.102 + direct * 0.48;
      data[k + 3] = srgb(tint.r * bright * (col ? col[a] : 1));
      data[k + 4] = srgb(tint.g * bright * (col ? col[a + 1] : 1) * 0.9);
      data[k + 5] = srgb(tint.b * bright * (col ? col[a + 2] : 1) * (lit || m.isShaderMaterial ? 1 : 0.833));
      if (m.isShaderMaterial) {
        const v = Math.cos(vec.y * 4 + 13 * data[k]) * 0.25 + Math.sin(data[k] * 58) * 0.5;
        data[k + 3] = 102 + v * 45;
        data[k + 4] = 163 + v * 46;
        data[k + 5] = 231 + v * 25;
      }
    }
    const parents = [];
    for (let node = o; node; node = node.parent) if (node.userData.blocker) parents.push(node);
    items.push({ data, idx, center, radius, parents, cast: o.castShadow });
  }
}
export class CanvasRenderer {
  constructor(canvas, game) {
    this.software = true;
    this.canvas = canvas;
    this.game = game;
    this.ctx = canvas.getContext('2d', { alpha: false });
    if (!this.ctx) throw Error('Canvas unavailable');
    this.shadowMap = {};
    this.cameraMatrix = new T.Matrix4();
    this.clip = new T.Frustum();
    this.vertices = new Float32Array(4096);
    this.river = Array.from({ length: 3073 }, (_, j) => stream(j / 64 - 24));
  }
  setPixelRatio() {}
  setSize(width, height) {
    this.width = width;
    this.height = height;
    this.canvas.style.width = width + 'px';
    this.canvas.style.height = height + 'px';
    this.resize(false);
  }
  resize(fast) {
    const k = Math.min(1, Math.sqrt((fast ? 285000 : 1370000) / (this.width * this.height)));
    this.fast = fast;
    const w = (this.w = this.canvas.width = Math.round(this.width * k)),
      h = (this.h = this.canvas.height = Math.round(this.height * k));
    this.image = this.ctx.createImageData(w, h);
    this.out = new Uint32Array(this.image.data.buffer);
    this.depth = new Float32Array(w * h);
    this.base = new Uint32Array(w * h);
    this.z = new Float32Array(w * h);
    this.invalid = true;
  }
  setAnimationLoop(cb) {
    let last = -Infinity;
    const run = (t) => {
      if (t - last > 31) {
        last = t;
        cb();
      }
      requestAnimationFrame(run);
    };
    requestAnimationFrame(run);
  }
  scratch(size) {
    if (this.vertices.length < size) this.vertices = new Float32Array(size);
    return this.vertices;
  }
  prepare() {
    const { island, village, storybookGarden, riverGarden, farm } = this.game;
    const ground = island.group.children.find((o) => o.isMesh && o.material.vertexColors);
    const lawn = ground.material.map.image;
    this.grass = lawn.getContext('2d').getImageData(0, 0, lawn.width, lawn.height).data;
    this.fixed = new Set([
      island.group,
      village.group,
      storybookGarden.group,
      farm.group.children[0],
      ...riverGarden.group.children.filter((o) => !riverGarden.ducks.includes(o)),
    ]);
    this.items = [];
    this.game._occluders.forEach(({ node }) => (node.userData.blocker = true));
    for (const g of this.fixed) g.traverse((o) => parts(o, this.items));
    this.sun = new Float32Array(sunSize ** 2);
    for (const { data, idx, cast } of this.items) {
      if (!cast) continue;
      const v = this.scratch(data.length);
      for (let i = 0; i < data.length; i += 6) {
        v[i] = (data[i] - 0.62 * data[i + 1] + 24) * 16;
        v[i + 1] = (data[i + 2] - 0.62 * data[i + 1] + 24) * 16;
        v[i + 2] = data[i + 1];
      }
      triangles(v, idx, null, this.sun, sunSize, sunSize, true);
    }
  }
  // Ray/plane intersections reproduce the paths even when a bank passes
  // through the near plane. The sky and water use simplified gradients.
  landscape(cam) {
    const { w, h, base, z, grass, sun, river } = this;
    const m = cam.matrixWorld.elements,
      f = 0.5 * h * cam.projectionMatrix.elements[5];
    for (let j = 0, k = 0; j < h; j++) {
      const y = (0.5 * h - j) / f,
        down = m[9] - m[5] * y;
      if (down < 0.003) {
        const t = Math.min(1, 0.34 - down * 7);
        base.fill(pack(255 - t * 130, 224 - t * 37, 187 + t * 66), k, k + w);
        z.fill(0, k, k + w);
        k += w;
        continue;
      }
      const d = m[13] / down,
        s = d / f;
      let x = m[12] + d * (m[4] * y - m[8]) - m[0] * s * w * 0.5;
      let b = m[14] + d * (m[6] * y - m[10]) - m[2] * s * w * 0.5;
      const dx = m[0] * s,
        dz = m[2] * s,
        level = 1 / d,
        water = down / (m[13] + 0.25);
      for (let i = 0; i < w; i++, x += dx, b += dz, k++) {
        const row = river[((b + 24) * 64) | 0];
        if (
          !row ||
          Math.abs(x) > 23.7 - Math.max(0, Math.abs(b) - 12) * 0.68 ||
          Math.abs(x - row.x) < row.r - 0.03
        ) {
          const f = Math.min(1, Math.max(0, (d - 18) / 22));
          const v = ocean[((x * 114) & 255) + 256 * ((b * 131) & 255)] * (1 - f);
          base[k] = pack(64 + v + f * 147, 161 + v * 0.66 + f * 42, 205 + v * 0.4 + f * 7);
          z[k] = water;
          continue;
        }
        const offset = ((((b + 25) * 40.96) | 0) * 2048 + (((x + 25) * 40.96) | 0)) * 4;
        const a = (((b + 24) * 16) | 0) * sunSize + (((x + 24) * 16) | 0);
        const sh =
          1.07 -
          (Number(sun[a] > 0.085) + Number(sun[a + 1] > 0.085) + Number(sun[a + sunSize] > 0.085)) * 0.072;
        base[k] = pack(grass[offset] * sh, grass[offset + 1] * sh * 0.961, grass[offset + 2] * sh * 0.907);
        z[k] = level;
      }
    }
  }
  draw(list, cam, pixels, depth) {
    const { w, h, clip } = this,
      m = cam.matrixWorldInverse.elements;
    const f = cam.projectionMatrix.elements[5] * h * 0.5;
    for (const part of list) {
      if (part.parents[0]?.visible === false || !clip.intersectsSphere(part)) continue;
      if (this.fast && part.radius < 0.08 && part.center.distanceToSquared(cam.position) > 165) continue;
      const { idx, data } = part,
        v = this.scratch(data.length);
      const haze = Math.min(0.68, Math.max(0, (cam.position.distanceTo(part.center) - 10) * 0.013));
      for (let k = 0; k < data.length; k += 6) {
        const x = data[k],
          y = data[k + 1],
          b = data[k + 2];
        const d = -(m[2] * x + m[6] * y + m[10] * b + m[14]);
        if (d < 0.14) {
          v[k + 2] = 0;
          continue;
        }
        const s = f / d;
        v[k] = w * 0.5 + s * (m[0] * x + m[4] * y + m[8] * b + m[12]);
        v[k + 1] = h * 0.5 - s * (m[1] * x + m[5] * y + m[9] * b + m[13]);
        v[k + 2] = 1 / d;
        v[k + 3] = data[k + 3] * (1 - haze) + haze * 255;
        v[k + 4] = data[k + 4] * (1 - haze) + haze * 223;
        v[k + 5] = data[k + 5] * (1 - haze) + haze * 207;
      }
      triangles(v, idx, pixels, depth, w, h);
    }
  }
  render(scene, camera) {
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    if (!this.items) this.prepare();
    const matrix = new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const delta = matrix.elements.some((v, i) => Math.abs(v - this.cameraMatrix.elements[i]) > 0.00075);
    if (delta || this.invalid) {
      if (delta && !this.invalid && !this.fast) this.resize(true);
      this.cameraMatrix.copy(matrix);
      this.clip.setFromProjectionMatrix(matrix);
      this.landscape(camera);
      this.draw(this.items, camera, this.base, this.z);
      this.invalid = false;
    } else if (this.fast) {
      this.resize(false);
      this.render(scene, camera);
      return;
    }
    this.out.set(this.base);
    this.depth.set(this.z);
    // Contact shadows for the actors are composed over the cached terrain.
    for (const actor of [this.game.player, ...this.game.npcs, this.game.enemy]) {
      if (!actor.group.visible) continue;
      const point = vec.copy(actor.group.position).project(camera),
        w = this.w,
        h = this.h;
      const px = (point.x + 1) * w * 0.5,
        py = (1 - point.y) * h * 0.5;
      if (px < 0 || px > w || py < 0 || py > h || point.z > 1 || point.z < 0) continue;
      const r = Math.min(
        h * 0.24,
        (0.49 * h * camera.projectionMatrix.elements[5]) / actor.group.position.distanceTo(camera.position),
      );
      const ry = r * 0.39;
      for (let j = Math.max(0, (py - ry) | 0); j <= Math.min(h - 1, py + ry); j++) {
        const v = (j - py) / ry;
        for (let i = Math.max(0, (px - r) | 0); i <= Math.min(w - 1, px + r); i++) {
          const u = (i - px) / r,
            a = 1 - 0.29 * Math.max(0, 1 - v * v - u * u);
          const k = j * w + i,
            c = this.out[k];
          this.out[k] = pack((c & 255) * a, ((c >> 8) & 255) * a, ((c >> 16) & 255) * a);
        }
      }
    }
    const actors = [];
    const visit = (o) => {
      if (!o.visible || this.fixed.has(o)) return;
      parts(o, actors);
      for (const c of o.children) visit(c);
    };
    visit(scene);
    this.draw(actors, camera, this.out, this.depth);
    this.ctx.putImageData(this.image, 0, 0);
  }
}
