import * as THREE from 'three';
import { group, box, ball, beam, cyl, bounds, batch, contact, ring, fence, pi } from './Kit.js';
import { patch, tree, flower } from './Botany.js';

export class Farm {
  constructor() {
    this.group = group();
    this.colliders = [];
    this.harvested = 0;
    this.plots = [];
    this.notice = '';
    this.noticeTimer = 0;
    const scenery = group(this.group);
    const boards = 0xbe7d41;
    for (const [x, z] of [
      [12.1, -2.8],
      [15.2, -2.8],
      [12.1, 0.8],
      [15.2, 0.8],
    ]) {
      const bed = group(scenery, x, 0, z);
      contact(bed, 0, 0, 3.58, 3.18);
      box(bed, 0x865331, 0, 0.117, 0, 2.43, 0.215, 2.15, 0.06);
      for (const side of [-1, 1]) {
        box(bed, boards, 0, 0.19, side * 1.07, 2.54, 0.22, 0.13, 0.03);
        box(bed, boards, side * 1.21, 0.19, 0, 0.13, 0.22, 2.14, 0.03);
      }
      for (let j = -2; j <= 2; j++) ball(bed, 0x9b5f3d, 0, 0.212, j * 0.386, 1.14, 0.072, 0.188);
      const marker = group(bed, 0.849, 0.31, 1.01);
      cyl(marker, boards, 0, 0.236, 0, 0.043, 0.054, 0.49);
      box(marker, 0xf3be74, 0, 0.451, 0, 0.488, 0.38, 0.094, 0.04);
      ball(marker, 0xec5633, 0, 0.435, 0.058, 0.11, 0.093, 0.044);
      flower(marker, 0, 0.51, 0.092, 0.075, 0x498639);
      const crop = group(this.group, x, 0.25, z);
      this.plots.push({ x, z, crop, stage: 0, growTime: 0 });
      this.colliders.push(bounds(x, z, 2.38, 2.09, 0.4));
    }
    for (const [x, z, len, yaw] of [
      [13.75, -4.57, 6.65, 0],
      [17.08, -0.98, 7.16, pi / 2],
      [10.38, -2.82, 3.51, pi / 2],
      [10.38, 1.11, 1.84, pi / 2],
    ]) {
      fence(scenery, x, z, len, Math.ceil(len), 0, yaw);
      this.colliders.push(bounds(x, z, yaw ? 0.155 : len, yaw ? len : 0.155, 1));
    }
    const scare = group(scenery, 16.4, 0, -0.97);
    cyl(scare, boards, 0, 0.94, 0, 0.079, 0.105, 1.88);
    beam(scare, boards, [-0.86, 1.35, 0], [0.86, 1.35, 0], 0.048);
    cyl(scare, 0x508f7c, 0, 1.17, 0, 0.27, 0.384, 0.58);
    ball(scare, 0xffd884, 0, 1.78, 0, 0.354, 0.37, 0.321, 16);
    for (const i of [-1, 1]) ball(scare, 0x5e341d, 0.137 * i, 1.79, 0.302, 0.038);
    cyl(scare, 0xf3b85b, 0, 2.121, 0, 0.277, 0.338, 0.32, 20);
    cyl(scare, 0xefa354, 0, 2, 0, 0.496, 0.512, 0.055, 24);
    flower(scare, 0.225, 2.1, 0.233, 0.12, 0xffefdb);
    tree(this.group, 9.54, 1.18, 1, false);
    this.colliders.push(bounds(9.54, 1.18, 0.51, 0.51));
    patch(scenery, 10.44, 2.12, 1.22, 9);
    patch(scenery, 16.99, 2.48, 0.87, 7);
    const basket = group(scenery, 16.61, 0, 2.45);
    cyl(basket, boards, 0, 0.22, 0, 0.394, 0.32, 0.437, 16);
    ring(basket, 0xffc26c, 0, 0.436, 0, 0.395, 0.044).rotation.x = pi / 2;
    for (let i = 0; i < 5; i++)
      ball(basket, 0xef5037, 0.217 * Math.sin(i * 1.254), 0.476, 0.217 * Math.cos(i * 1.254), 0.134);
    const can = group(scenery, 15.84, 0, 2.55);
    cyl(can, 0x6ba2a2, 0, 0.222, 0, 0.217, 0.264, 0.436, 18);
    ring(can, 0x547e7e, 0.19, 0.28, 0, 0.181, 0.032);
    beam(can, 0x6ba2a2, [-0.12, 0.12, 0], [-0.57, 0.46, 0], 0.069, 0.046);
    batch(scenery);
  }
  _drawCrop(plot) {
    const { stage, crop } = plot;
    crop.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
    });
    crop.clear();
    if (!stage) return;
    for (const x of [-0.66, 0, 0.66])
      for (const z of [-0.413, 0.413]) {
        const o = group(crop, x, 0, z);
        o.scale.setScalar([0, 0.37, 0.8, 1][stage]);
        cyl(o, 0x659d37, 0, 0.361, 0, 0.024, 0.04, 0.72, 7);
        for (const s of [-1, 1]) {
          ball(o, 0x75a842, s * 0.134, 0.51 + s * 0.117, 0, 0.208, 0.061, 0.133, 8).rotation.z = s * 0.52;
          if (stage === 3) {
            ball(o, 0xe94928, s * 0.127, 0.346, 0.086, 0.151, 0.149, 0.15, 12);
            flower(o, s * 0.127, 0.484, 0.086, 0.111, 0x417d3e, new THREE.Vector3(0, 1, 0.2));
          }
        }
      }
    batch(crop);
  }

  nearest(position, range = 2.32) {
    let nearest = null;
    let best = range;
    for (const plot of this.plots) {
      const d = Math.hypot(position.x - plot.x, position.z - plot.z);
      if (d < best) {
        best = d;
        nearest = plot;
      }
    }
    return nearest;
  }

  promptFor(plot) {
    return plot
      ? ['种下种子', '给幼苗浇水', `生长中 · ${Math.ceil(18 - plot.growTime)} 秒`, '收获蔬菜'][plot.stage]
      : '';
  }

  interact(position) {
    const plot = this.nearest(position);
    if (!plot) return false;
    if (plot.stage === 0) {
      plot.stage = 1;
      this.notice = '种子种好了！再来浇点水吧 💧';
    } else if (plot.stage === 1) {
      plot.stage = 2;
      plot.growTime = 0;
      this.notice = '浇水成功！作物正在慢慢长大 🌱';
    } else if (plot.stage === 2) {
      this.notice = '小苗还在生长，过一会儿再来看看';
      this.noticeTimer = 2.4;
      return true;
    } else {
      plot.stage = 0;
      plot.growTime = 0;
      this.harvested += 1;
      this.notice = `收获成功！已收获 ${this.harvested} 份番茄`;
    }
    this._drawCrop(plot);
    this.noticeTimer = 3.2;
    this._updateHud();
    return true;
  }

  _updateHud() {
    const count = document.getElementById('harvest-count');
    if (count) count.textContent = String(this.harvested);
  }

  update(dt) {
    if (this.noticeTimer > 0) this.noticeTimer -= dt;
    for (const plot of this.plots) {
      if (plot.stage === 2) {
        plot.growTime += dt;
        if (plot.growTime >= 18) {
          plot.stage = 3;
          this._drawCrop(plot);
          this.notice = '番茄成熟啦！快来收获吧 🍅';
          this.noticeTimer = 4;
        }
      }
    }
    const notice = document.getElementById('farm-notice');
    if (notice) {
      if (notice.textContent !== this.notice) notice.textContent = this.notice;
      notice.classList.toggle('visible', this.noticeTimer > 0);
    }
  }
}
