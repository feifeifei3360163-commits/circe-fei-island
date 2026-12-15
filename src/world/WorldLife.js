import * as THREE from 'three';

// Lightweight procedural island life: drifting petals, butterflies, fireflies,
// and small cherry-blossom groves. Shared geometries/materials keep the scene light.
export class WorldLife {
  constructor() {
    this.group = new THREE.Group();
    this.time = 0;
    this.petals = [];
    this.butterflies = [];
    this.fireflies = [];
    this.blossomTrees = [];
    this._buildBlossomTrees();
    this._buildPetals();
    this._buildButterflies();
    this._buildFireflies();
  }

  _buildBlossomTrees() {
    const trunkMat = new THREE.MeshToonMaterial({ color: 0x76513e });
    const branchMat = new THREE.MeshToonMaterial({ color: 0x896047 });
    const blossomMats = [
      new THREE.MeshToonMaterial({ color: 0xf3a9c5 }),
      new THREE.MeshToonMaterial({ color: 0xf7bfd0 }),
      new THREE.MeshToonMaterial({ color: 0xffd9e4 }),
    ];
    const trunkGeo = new THREE.CylinderGeometry(0.16, 0.25, 2.65, 7);
    const branchGeo = new THREE.CylinderGeometry(0.055, 0.09, 1.15, 6);
    const canopyGeo = new THREE.SphereGeometry(1, 9, 7);
    const petalGeo = new THREE.CircleGeometry(0.12, 6);
    const petalMat = new THREE.MeshToonMaterial({
      color: 0xf5b5cb, side: THREE.DoubleSide, transparent: true, opacity: 0.72,
    });

    // Keep the central village, combat area and east-side farm reasonably open.
    const positions = [
      [-14.2, -6.5], [-16.0, 4.4], [-10.5, 14.2],
      [3.8, 16.0], [10.8, 12.2], [10.8, -14.4],
    ];

    positions.forEach(([x, z], index) => {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.32;
      trunk.castShadow = true;
      tree.add(trunk);

      for (let j = 0; j < 4; j++) {
        const branch = new THREE.Mesh(branchGeo, branchMat);
        const angle = (j / 4) * Math.PI * 2 + index * 0.43;
        branch.position.set(Math.cos(angle) * 0.42, 1.55 + (j % 2) * 0.28, Math.sin(angle) * 0.42);
        branch.rotation.z = Math.cos(angle) * -0.75;
        branch.rotation.x = Math.sin(angle) * 0.75;
        tree.add(branch);
      }

      const crownPoints = [
        [0, 2.85, 0, 1.18],
        [-0.72, 2.55, 0.12, 0.82],
        [0.7, 2.62, -0.08, 0.86],
        [0.08, 3.35, 0.52, 0.76],
        [-0.15, 3.2, -0.58, 0.78],
      ];
      crownPoints.forEach(([cx, cy, cz, scale], j) => {
        const crown = new THREE.Mesh(canopyGeo, blossomMats[(index + j) % blossomMats.length]);
        crown.position.set(cx, cy, cz);
        crown.scale.set(scale, scale * 0.78, scale);
        crown.castShadow = true;
        tree.add(crown);
      });

      // A few loose blossoms around the roots make the trees feel planted in the island.
      for (let j = 0; j < 7; j++) {
        const petal = new THREE.Mesh(petalGeo, petalMat);
        const angle = j * 2.399 + index;
        const radius = 0.55 + (j % 3) * 0.28;
        petal.position.set(Math.cos(angle) * radius, 0.035 + (j % 2) * 0.008, Math.sin(angle) * radius);
        petal.rotation.x = -Math.PI / 2;
        petal.rotation.z = angle;
        tree.add(petal);
      }

      tree.position.set(x, 0, z);
      tree.rotation.y = index * 0.71;
      this.group.add(tree);
      this.blossomTrees.push({ tree, phase: index * 1.3, sway: 0.012 + (index % 3) * 0.004 });
    });
  }

  _buildPetals() {
    const geometry = new THREE.CircleGeometry(0.075, 7);
    const material = new THREE.MeshToonMaterial({
      color: 0xf6a9c5, side: THREE.DoubleSide, transparent: true, opacity: 0.86,
    });
    for (let i = 0; i < 32; i++) {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(
        Math.sin(i * 12.37) * 18,
        1.2 + (i % 8) * 0.62,
        Math.cos(i * 7.91) * 17
      );
      mesh.rotation.set(i * 0.7, i * 1.3, i * 0.4);
      this.group.add(mesh);
      this.petals.push({
        mesh,
        speed: 0.35 + (i % 5) * 0.09,
        drift: 0.5 + (i % 4) * 0.18,
        phase: i * 1.7,
      });
    }
  }

  _buildButterflies() {
    const wingGeo = new THREE.SphereGeometry(0.12, 8, 6);
    const bodyGeo = new THREE.CapsuleGeometry(0.025, 0.12, 3, 5);
    const colors = [0xffd36e, 0xf5a6c8, 0x9ed8d0, 0xc7b0ed];
    for (let i = 0; i < 7; i++) {
      const group = new THREE.Group();
      const color = new THREE.MeshToonMaterial({ color: colors[i % colors.length] });
      const wingL = new THREE.Mesh(wingGeo, color);
      const wingR = new THREE.Mesh(wingGeo, color);
      wingL.scale.set(1, 0.28, 0.72);
      wingR.scale.set(1, 0.28, 0.72);
      wingL.position.x = -0.11;
      wingR.position.x = 0.11;
      const body = new THREE.Mesh(bodyGeo, new THREE.MeshToonMaterial({ color: 0x594b48 }));
      body.rotation.x = Math.PI / 2;
      group.add(wingL, wingR, body);
      group.position.set(Math.sin(i * 2.4) * 10, 1.5 + (i % 3) * 0.5, Math.cos(i * 1.8) * 9);
      this.group.add(group);
      this.butterflies.push({
        group, wingL, wingR, phase: i * 1.9,
        radius: 3.2 + (i % 3) * 1.3,
        speed: 0.18 + (i % 4) * 0.035,
        centerX: Math.sin(i * 2.4) * 5,
        centerZ: Math.cos(i * 1.8) * 5,
      });
    }
  }

  _buildFireflies() {
    const dotGeo = new THREE.SphereGeometry(0.055, 7, 6);
    const haloGeo = new THREE.SphereGeometry(0.15, 7, 6);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xeaffad });
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xdfff9c, transparent: true, opacity: 0.18, depthWrite: false,
    });
    for (let i = 0; i < 18; i++) {
      const group = new THREE.Group();
      const dot = new THREE.Mesh(dotGeo, dotMat);
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.scale.set(1, 0.8, 1);
      group.add(halo, dot);
      group.position.set(Math.sin(i * 8.1) * 16, 0.45 + (i % 5) * 0.24, Math.cos(i * 5.7) * 15);
      this.group.add(group);
      this.fireflies.push({
        group, halo, phase: i * 1.41, centerX: group.position.x, centerZ: group.position.z,
        radius: 0.5 + (i % 4) * 0.22,
      });
    }
  }

  update(dt) {
    this.time += dt;
    for (const tree of this.blossomTrees) {
      tree.tree.rotation.z = Math.sin(this.time * 0.7 + tree.phase) * tree.sway;
    }
    for (const p of this.petals) {
      const t = this.time * p.speed + p.phase;
      p.mesh.position.y -= p.speed * dt * 0.22;
      p.mesh.position.x += Math.sin(t) * p.drift * dt * 0.16;
      p.mesh.position.z += Math.cos(t * 0.8) * p.drift * dt * 0.12;
      p.mesh.rotation.z += dt * p.speed;
      if (p.mesh.position.y < 0.12) {
        p.mesh.position.y = 5 + (p.phase % 3);
        p.mesh.position.x = Math.sin(p.phase) * 18;
        p.mesh.position.z = Math.cos(p.phase * 1.3) * 17;
      }
    }
    for (const f of this.fireflies) {
      const t = this.time * 0.75 + f.phase;
      f.group.position.x = f.centerX + Math.cos(t) * f.radius;
      f.group.position.z = f.centerZ + Math.sin(t * 1.2) * f.radius;
      f.group.position.y = 0.5 + (Math.sin(t * 2.4) + 1) * 0.42;
      const glow = Math.max(0.04, (Math.sin(t * 1.8) + 1) * 0.13);
      f.halo.material.opacity = glow;
      f.group.visible = Math.sin(t * 1.8) > -0.45;
    }
    for (const b of this.butterflies) {
      const t = this.time * b.speed + b.phase;
      b.group.position.set(
        b.centerX + Math.cos(t) * b.radius,
        1.45 + Math.sin(t * 2.2) * 0.42,
        b.centerZ + Math.sin(t) * b.radius
      );
      b.group.rotation.y = -t;
      const flap = 0.35 + Math.abs(Math.sin(this.time * 12 + b.phase)) * 0.9;
      b.wingL.rotation.z = flap;
      b.wingR.rotation.z = -flap;
    }
  }
}
