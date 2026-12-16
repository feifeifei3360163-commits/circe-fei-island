import * as THREE from 'three';
import { toonMaterial, addOutline, toonify, cloneModel, normalizeModel } from '../core/toon.js';

// A warm storybook village. Procedural cottages are used whenever optional GLBs
// are unavailable, so the island never falls back to plain cubes.
export class Village {
  constructor(models = {}) {
    this.group = new THREE.Group();
    this.colliders = [];
    const houseModels = [models.house1, models.house2, models.house3, models.house4].filter(Boolean);
    const houses = [
      { x: -6, z: -4, w: 3.8, d: 3.4, h: 2.65, roof: 0xb85d43, trim: 0xf5d9a5 },
      { x: 6, z: -4, w: 4.1, d: 3.5, h: 2.5, roof: 0x638a78, trim: 0xf6e5bd },
      { x: -7, z: 3, w: 3.7, d: 3.8, h: 2.8, roof: 0x7187a8, trim: 0xf8e7c4 },
      { x: 7, z: 4, w: 3.8, d: 3.6, h: 2.55, roof: 0xd49a43, trim: 0xf7e6bf },
      { x: 0, z: -8, w: 4.8, d: 4.0, h: 3.0, roof: 0xb96a4c, trim: 0xffedc9, hero: true },
    ];
    houses.forEach((h, i) => {
      const model = h.hero ? (models.inn || null) : (houseModels.length ? houseModels[i % houseModels.length] : null);
      if (model) this._modelHouse(h, model);
      else this._cottage(h);
    });
    this._buildGardenDetails();
  }

  _modelHouse({ x, z, h }, gltf) {
    const house = cloneModel(gltf.scene);
    toonify(house, { outline: true });
    normalizeModel(house, { targetHeight: h * 1.45 });
    house.position.set(x, 0, z);
    this.group.add(house);
    house.updateWorldMatrix(true, true);
    const bb = new THREE.Box3().setFromObject(house);
    const insetX = (bb.max.x - bb.min.x) * 0.18;
    const insetZ = (bb.max.z - bb.min.z) * 0.18;
    this.colliders.push(new THREE.Box3(
      new THREE.Vector3(bb.min.x + insetX, 0, bb.min.z + insetZ),
      new THREE.Vector3(bb.max.x - insetX, bb.max.y, bb.max.z - insetZ)
    ));
  }

  _cottage({ x, z, w, d, h, roof, trim, hero = false }) {
    const cottage = new THREE.Group();
    const wallMat = toonMaterial(hero ? 0xffe9c4 : 0xf3dfb8);
    const roofMat = toonMaterial(roof);
    const wood = toonMaterial(0x94603f);
    const cream = toonMaterial(trim || 0xffedce);
    const glass = toonMaterial(0x91c7d0);
    const dark = toonMaterial(0x594637);

    const walls = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    walls.position.y = h / 2;
    walls.castShadow = true; walls.receiveShadow = true;
    cottage.add(walls);
    addOutline(walls, { thickness: 0.012 });

    // Two broad roof planes meet at a ridge, giving the houses a real cottage silhouette.
    const rise = hero ? 1.55 : 1.25;
    const half = w / 2 + 0.32;
    const slope = Math.hypot(half, rise);
    const angle = Math.atan2(rise, half);
    const roofDepth = d + 0.62;
    const left = new THREE.Mesh(new THREE.BoxGeometry(slope, 0.2, roofDepth), roofMat);
    left.position.set(-half / 2, h + rise / 2, 0);
    left.rotation.z = angle;
    const right = new THREE.Mesh(new THREE.BoxGeometry(slope, 0.2, roofDepth), roofMat);
    right.position.set(half / 2, h + rise / 2, 0);
    right.rotation.z = -angle;
    left.castShadow = right.castShadow = true;
    cottage.add(left, right);
    addOutline(left, { thickness: 0.018 }); addOutline(right, { thickness: 0.018 });

    // Timber gables on the front and back.
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-w / 2, 0); gableShape.lineTo(0, rise); gableShape.lineTo(w / 2, 0); gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.12, bevelEnabled: false });
    for (const side of [-1, 1]) {
      const gable = new THREE.Mesh(gableGeo, wallMat);
      gable.position.set(x * 0 + 0, h - 0.02, side * (d / 2 - 0.02));
      if (side < 0) gable.rotation.y = Math.PI;
      cottage.add(gable);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.12, 0.14), wood);
      beam.position.set(0, h + 0.02, side * (d / 2 + 0.06));
      cottage.add(beam);
    }

    // Front door with a warm frame, handle and little canopy.
    const front = d / 2 + 0.075;
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.72, 0.16), wood);
    doorFrame.position.set(0, 0.88, front);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.55, 0.08), dark);
    door.position.set(0, 0.82, front + 0.1);
    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 0.025), toonMaterial(0x9d6845));
    doorPanel.position.set(0, 0.9, front + 0.15);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), toonMaterial(0xf5c86d));
    knob.position.set(0.23, 0.8, front + 0.2);
    cottage.add(doorFrame, door, doorPanel, knob);

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.13, 0.62), roofMat);
    canopy.position.set(0, 1.82, front + 0.22);
    cottage.add(canopy);

    // Paired glowing windows with timber crossbars.
    for (const wx of [-w * 0.29, w * 0.29]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.78, 0.13), wood);
      frame.position.set(wx, h * 0.63, front);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.06), glass);
      pane.position.set(wx, h * 0.63, front + 0.08);
      const vertical = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.64, 0.05), cream);
      vertical.position.set(wx, h * 0.63, front + 0.12);
      const horizontal = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.055, 0.05), cream);
      horizontal.position.set(wx, h * 0.63, front + 0.12);
      cottage.add(frame, pane, vertical, horizontal);
    }

    // Chimney and a tiny front step.
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.05, 0.48), toonMaterial(0xb76f53));
    chimney.position.set(w * 0.28, h + rise + 0.38, -d * 0.2);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.15, 0.62), cream);
    cap.position.set(w * 0.28, h + rise + 0.94, -d * 0.2);
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.18, 0.62), toonMaterial(0xd8bd91));
    step.position.set(0, 0.09, front + 0.34);
    cottage.add(chimney, cap, step);

    // A warm timber welcome plaque above the hero cottage entrance.
    if (hero) {
      const plaque = new THREE.Group();
      const postMat = toonMaterial(0x8b5837);
      const frameMat = toonMaterial(0xb97843);
      const faceMat = toonMaterial(0xffe4b2);
      for (const sx of [-1.48, 1.48]) {
        const support = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.05, 0.14), postMat);
        support.position.set(sx, 0.12, 0);
        plaque.add(support);
      }
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.92, 0.2), frameMat);
      frame.position.y = 0.55;
      const face = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.7, 0.08), faceMat);
      face.position.set(0, 0.56, 0.13);
      plaque.add(frame, face);
      const canvas = document.createElement('canvas');
      canvas.width = 768; canvas.height = 180;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#6e482d';
      ctx.textAlign = 'center';
      ctx.font = '600 43px Georgia, serif';
      ctx.fillText('Welcome to', 384, 66);
      ctx.font = '600 48px Georgia, serif';
      ctx.fillText('Circe Fei Island ♡', 384, 132);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      const lettering = new THREE.Mesh(new THREE.PlaneGeometry(2.95, 0.62), new THREE.MeshBasicMaterial({ map: texture, transparent: true }));
      lettering.position.set(0, 0.56, 0.18);
      plaque.add(lettering);
      plaque.position.set(0, h + rise + 0.18, front + 0.15);
      cottage.add(plaque);
    }

    // Small flower boxes under the windows.
    for (const wx of [-w * 0.29, w * 0.29]) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.24), wood);
      box.position.set(wx, h * 0.34, front + 0.16);
      cottage.add(box);
      for (let i = 0; i < 5; i++) {
        const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.105, 8, 7), toonMaterial([0xf4a9bd, 0xffdf87, 0xffffff][i % 3]));
        bloom.position.set(wx - 0.32 + i * 0.16, h * 0.34 + 0.17, front + 0.17);
        cottage.add(bloom);
      }
    }

    cottage.position.set(x, 0, z);
    this.group.add(cottage);
    this.colliders.push(new THREE.Box3(
      new THREE.Vector3(x - w * 0.43, 0, z - d * 0.43),
      new THREE.Vector3(x + w * 0.43, h, z + d * 0.43)
    ));
  }

  _buildGardenDetails() {
    const wood = toonMaterial(0x9a6946);
    // Low picket fences soften the cottage yards without blocking the central lanes.
    for (const side of [-1, 1]) {
      const x = side * 9.1;
      for (let i = 0; i < 7; i++) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.72, 0.13), wood);
        post.position.set(x, 0.36, -1.8 + i * 0.62);
        post.rotation.x = -0.08;
        this.group.add(post);
      }
      for (const y of [0.25, 0.52]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 4.0), wood);
        rail.position.set(x, y, 0.05);
        this.group.add(rail);
      }
    }
  }
}
