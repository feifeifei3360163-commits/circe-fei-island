import * as THREE from 'three';

export class Farm {
  constructor() {
    this.group = new THREE.Group();
    this.harvested = 0;
    this.plots = [];
    this.notice = '走近菜地，按 E 种下种子';
    this.noticeTimer = 0;
    this._buildGarden();
  }

  _mat(color) { return new THREE.MeshToonMaterial({ color }); }

  _buildGarden() {
    const wood = this._mat(0x9b6946);
    const soil = this._mat(0x765039);
    const grass = this._mat(0x78ad68);
    const clearing = new THREE.Mesh(new THREE.CircleGeometry(5.2, 40), grass);
    clearing.rotation.x = -Math.PI / 2;
    clearing.position.set(13.8, 0.025, -1);
    this.group.add(clearing);

    for (let i = 0; i < 5; i++) {
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.12, 8), this._mat(0xd7cfb7));
      stone.position.set(10.2 + i * 0.72, 0.08, 3.1 - i * 0.72);
      stone.rotation.y = i * 0.3;
      this.group.add(stone);
    }

    const positions = [[12.1, -2.8], [15.2, -2.8], [12.1, 0.8], [15.2, 0.8]];
    positions.forEach(([x, z], index) => {
      const bed = new THREE.Group();
      bed.position.set(x, 0, z);
      const soilMesh = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.22, 2.25), soil);
      soilMesh.position.y = 0.16;
      soilMesh.castShadow = true;
      bed.add(soilMesh);

      const rails = [
        [0, 0.27, -1.13, 2.55, 0.16, 0.12], [0, 0.27, 1.13, 2.55, 0.16, 0.12],
        [-1.22, 0.27, 0, 0.12, 0.16, 2.25], [1.22, 0.27, 0, 0.12, 0.16, 2.25],
      ];
      rails.forEach(([px, py, pz, sx, sy, sz]) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), wood);
        rail.position.set(px, py, pz);
        rail.castShadow = true;
        bed.add(rail);
      });

      const crop = new THREE.Group();
      crop.position.y = 0.3;
      bed.add(crop);
      const sign = new THREE.Group();
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.42, 0.1), this._mat(0xf1dfb5));
      board.position.y = 0.58;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.65, 6), wood);
      post.position.set(0, 0.28, 0.12);
      sign.add(board, post);
      sign.position.set(0.82, 0, 1.05);
      bed.add(sign);
      this.group.add(bed);
      const plot = { index, x, z, bed, crop, stage: 0, growTime: 0 };
      this.plots.push(plot);
      this._drawCrop(plot);
    });

    const fence = (x1, z1, x2, z2, count) => {
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.8, 0.16), wood);
        post.position.set(x1 + (x2 - x1) * t, 0.4, z1 + (z2 - z1) * t);
        post.castShadow = true;
        this.group.add(post);
      }
      for (const y of [0.28, 0.58]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(x2 - x1, z2 - z1), 0.11, 0.12), wood);
        rail.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
        rail.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
        this.group.add(rail);
      }
    };
    fence(10.6, -4.5, 17.2, -4.5, 8);
    fence(17.2, -4.5, 17.2, 2.6, 8);
    fence(17.2, 2.6, 10.6, 2.6, 8);
    fence(10.6, 2.6, 10.6, -4.5, 8);

    const scarecrow = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.1, 8), wood);
    pole.position.y = 1.05;
    const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.34), this._mat(0xe7a66c));
    shirt.position.y = 1.35;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), this._mat(0xf1d5a6));
    head.position.y = 2;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.42, 8), this._mat(0x6d8c58));
    hat.position.y = 2.38;
    const arms = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 0.14), wood);
    arms.position.y = 1.65;
    scarecrow.add(pole, shirt, head, hat, arms);
    scarecrow.position.set(16.4, 0, 1.65);
    this.group.add(scarecrow);

    this._buildOrchard(wood);
  }

  _buildOrchard(wood) {
    const trunkMat = this._mat(0x8b5d3f);
    const leafMats = [this._mat(0x6f9e52), this._mat(0x83ad5b), this._mat(0x9cbd6d)];
    const fruitMat = this._mat(0xe56e55);
    const fruitHighlight = this._mat(0xf5b56b);
    const flowerMats = [this._mat(0xf4c4d2), this._mat(0xffe5a6), this._mat(0xf7f0df)];
    const trunkGeo = new THREE.CylinderGeometry(0.13, 0.2, 1.65, 7);
    const leafGeo = new THREE.SphereGeometry(0.72, 9, 7);
    const fruitGeo = new THREE.SphereGeometry(0.13, 8, 7);

    [[9.45, -2.55], [9.45, 1.15]].forEach(([x, z], index) => {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 0.82;
      trunk.castShadow = true;
      tree.add(trunk);

      for (let i = 0; i < 5; i++) {
        const crown = new THREE.Mesh(leafGeo, leafMats[(i + index) % leafMats.length]);
        const angle = i * Math.PI * 0.4;
        crown.position.set(Math.cos(angle) * 0.42, 1.75 + (i % 2) * 0.28, Math.sin(angle) * 0.42);
        crown.scale.set(1, 0.82, 1);
        crown.castShadow = true;
        tree.add(crown);

        if (i < 4) {
          const fruit = new THREE.Mesh(fruitGeo, index ? fruitHighlight : fruitMat);
          fruit.position.set(Math.cos(angle) * 0.86, 1.55 + (i % 2) * 0.3, Math.sin(angle) * 0.86);
          tree.add(fruit);
        }
      }
      tree.position.set(x, 0, z);
      this.group.add(tree);

      // Flower tufts and tiny stones soften the edge between orchard and path.
      for (let i = 0; i < 9; i++) {
        const angle = i * 2.399 + index;
        const radius = 0.7 + (i % 3) * 0.2;
        const flower = new THREE.Mesh(
          new THREE.SphereGeometry(0.105, 7, 6),
          flowerMats[i % flowerMats.length]
        );
        flower.position.set(x + Math.cos(angle) * radius, 0.13, z + Math.sin(angle) * radius);
        flower.scale.y = 0.65;
        this.group.add(flower);
      }
    });

    // A small harvest basket beside the beds gives the farm a lived-in focal point.
    const basket = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.3, 9), this._mat(0xb47a45));
    base.position.y = 0.18;
    basket.add(base);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 5, 12), this._mat(0xd49a5c));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.34;
    basket.add(rim);
    for (let i = 0; i < 4; i++) {
      const tomato = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 7), fruitMat);
      tomato.position.set(Math.cos(i * Math.PI / 2) * 0.17, 0.42 + (i % 2) * 0.05, Math.sin(i * Math.PI / 2) * 0.17);
      basket.add(tomato);
    }
    basket.position.set(17.7, 0, 0.9);
    this.group.add(basket);

    // A small watering can is decorative; watering is still performed with the existing E action.
    const can = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.42, 8), this._mat(0x8aa8a0));
    body.rotation.z = Math.PI / 2;
    body.position.y = 0.27;
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.08, 0.55, 7), this._mat(0x8aa8a0));
    spout.rotation.z = -Math.PI / 3;
    spout.position.set(0.34, 0.42, 0);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.045, 5, 10, Math.PI), this._mat(0x6d8982));
    handle.position.set(-0.05, 0.48, 0);
    can.add(body, spout, handle);
    can.position.set(17.75, 0, -0.2);
    this.group.add(can);
  }

  _drawCrop(plot) {
    plot.crop.clear();
    const leaf = this._mat(plot.stage >= 2 ? 0x4f9b58 : 0x79b85d);
    const stem = this._mat(0x568c49);
    const fruit = this._mat(0xe87957);
    if (plot.stage === 0) return;
    const height = plot.stage === 1 ? 0.25 : plot.stage === 2 ? 0.58 : 0.82;
    for (let i = 0; i < 5; i++) {
      const x = (i % 3 - 1) * 0.52;
      const z = (Math.floor(i / 3) - 0.5) * 0.62;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, height, 6), stem);
      stalk.position.set(x, height / 2, z);
      plot.crop.add(stalk);
      const leafMesh = new THREE.Mesh(new THREE.SphereGeometry(plot.stage === 1 ? 0.13 : 0.2, 8, 6), leaf);
      leafMesh.scale.set(1.5, 0.55, 0.8);
      leafMesh.position.set(x + 0.13, height * 0.72, z);
      plot.crop.add(leafMesh);
      if (plot.stage === 3) {
        const tomato = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), fruit);
        tomato.position.set(x - 0.08, height * 0.68, z + 0.12);
        plot.crop.add(tomato);
      }
    }
  }

  nearest(position, range = 2.8) {
    let nearest = null;
    let best = range;
    for (const plot of this.plots) {
      const d = Math.hypot(position.x - plot.x, position.z - plot.z);
      if (d < best) { best = d; nearest = plot; }
    }
    return nearest;
  }

  promptFor(plot) {
    return plot ? ['种下种子', '给幼苗浇水', '作物生长中…', '收获蔬菜'][plot.stage] : '';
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
      this.notice = `收获成功！已收获 ${this.harvested} 份蔬菜 🥕`;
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
          this.notice = '蔬菜成熟啦！快来收获吧 🍅';
          this.noticeTimer = 4;
        }
      }
    }
    const notice = document.getElementById('farm-notice');
    if (notice) {
      notice.textContent = this.notice;
      notice.classList.toggle('visible', this.noticeTimer > 0);
    }
  }
}
