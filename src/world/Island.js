import * as THREE from 'three';
import { toonMaterial, addOutline, toonify, cloneModel, normalizeModel } from '../core/toon.js';

// The island: an irregular flat-topped landmass with a sloped cliff into the water,
// perimeter trees, and outdoor lighting. The walkable top stays at y=0.
export class Island {
  constructor(models = {}) {
    this.group = new THREE.Group();
    this.colliders = [];
    this.boundaryRadius = 20;
    this._treeModels = [models.tree1, models.tree2].filter(Boolean);

    // Smooth-but-irregular coastline radius (min ~21 keeps it outside the boundary).
    this._coastR = (a) =>
      25 + 2.0 * Math.sin(3 * a + 0.6) + 1.2 * Math.sin(7 * a + 2.1) + 0.6 * Math.sin(11 * a + 3.7);
    this.radius = 27;

    this._buildTerrain();

    // Water
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(400, 400),
      new THREE.MeshToonMaterial({ color: 0x5fb6d9 })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.3;
    this.group.add(water);

    this._addTrees();
  }

  _buildTerrain() {
    const SEG = 84;
    const CLIFF_BOTTOM = -4;
    const CLIFF_INSET = 1.4; // cliff base pulled inward for an overhang-free slope

    const coast = [];
    for (let i = 0; i < SEG; i++) {
      const a = (i / SEG) * Math.PI * 2;
      const r = this._coastR(a);
      coast.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
    }

    // Flat green top: fan from center to the irregular coastline.
    const topPos = [];
    for (let i = 0; i < SEG; i++) {
      const p = coast[i];
      const q = coast[(i + 1) % SEG];
      topPos.push(0, 0, 0, q.x, 0, q.z, p.x, 0, p.z);
    }
    const topGeo = new THREE.BufferGeometry();
    topGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPos, 3));
    topGeo.computeVertexNormals();
    const top = new THREE.Mesh(topGeo, toonMaterial(0x8ec96a));
    top.receiveShadow = true;
    this.group.add(top);

    // Cliff skirt: quads from the coast edge (y=0) down/in to a lower ring.
    const skirtPos = [];
    for (let i = 0; i < SEG; i++) {
      const hi = coast[i];
      const hj = coast[(i + 1) % SEG];
      const k = (r) => (r - CLIFF_INSET) / r;
      const li = new THREE.Vector3(hi.x * k(this._coastR((i / SEG) * Math.PI * 2)), CLIFF_BOTTOM, hi.z * k(this._coastR((i / SEG) * Math.PI * 2)));
      const lj = new THREE.Vector3(hj.x * k(this._coastR(((i + 1) / SEG) * Math.PI * 2)), CLIFF_BOTTOM, hj.z * k(this._coastR(((i + 1) / SEG) * Math.PI * 2)));
      // two triangles (outward-facing)
      skirtPos.push(hi.x, hi.y, hi.z, li.x, li.y, li.z, lj.x, lj.y, lj.z);
      skirtPos.push(hi.x, hi.y, hi.z, lj.x, lj.y, lj.z, hj.x, hj.y, hj.z);
    }
    const skirtGeo = new THREE.BufferGeometry();
    skirtGeo.setAttribute('position', new THREE.Float32BufferAttribute(skirtPos, 3));
    skirtGeo.computeVertexNormals();
    const skirtMat = new THREE.MeshToonMaterial({ color: 0xc9b487, side: THREE.DoubleSide, flatShading: true });
    const skirt = new THREE.Mesh(skirtGeo, skirtMat);
    this.group.add(skirt);
  }

  _addTrees() {
    const count = 20;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + 0.3;
      // Line the coast: near the shore but always a bit inside the irregular edge.
      const r = Math.min(21 + (i % 3) * 1.4, this._coastR(a) - 1.6);
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;

      const model = this._treeModels.length ? this._treeModels[i % this._treeModels.length] : null;
      this.group.add(model ? this._modelTree(x, z, model) : this._tree(x, z));

      const box = new THREE.Box3(
        new THREE.Vector3(x - 0.4, 0, z - 0.4),
        new THREE.Vector3(x + 0.4, 4, z + 0.4)
      );
      this.colliders.push(box);
    }
  }

  _modelTree(x, z, gltf) {
    const tree = cloneModel(gltf.scene);
    toonify(tree, { outline: true });
    normalizeModel(tree, { targetHeight: 4.2 });
    tree.position.set(x, 0, z);
    tree.rotation.y = x * 0.7 + z; // vary orientation without RNG
    return tree;
  }

  _tree(x, z) {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.28, 1.4, 8),
      toonMaterial(0x9c6b3f)
    );
    trunk.position.y = 0.7;
    const canopyColors = [0xffb6ca, 0xffc8d7, 0xf4a2bd, 0xffd6df];
    for (let i = 0; i < 7; i++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.78 + (i % 3) * 0.12, 12, 9),
        toonMaterial(canopyColors[i % canopyColors.length])
      );
      const a = i / 7 * Math.PI * 2;
      puff.position.set(Math.cos(a) * 0.58, 2.55 + (i % 2) * 0.35, Math.sin(a) * 0.58);
      puff.scale.y = 0.82;
      puff.castShadow = true;
      tree.add(puff);
    }
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 9), toonMaterial(0xffc0d2));
    crown.position.y = 3.0; crown.scale.y = 0.86; tree.add(crown);
    tree.add(trunk);
    tree.position.set(x, 0, z);
    return tree;
  }

  addLighting(scene) {
    const hemi = new THREE.HemisphereLight(0xcfefff, 0x6b8f5a, 0.9);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff3d6, 1.6);
    sun.position.set(15, 24, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 80;
    sun.shadow.camera.left = -30;
    sun.shadow.camera.right = 30;
    sun.shadow.camera.top = 30;
    sun.shadow.camera.bottom = -30;
    scene.add(sun);
  }
}
