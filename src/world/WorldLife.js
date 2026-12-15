import * as THREE from 'three';

// Lightweight ambient life for the island: drifting blossom petals and tiny
// butterflies. All meshes are procedural and share geometry/materials.
export class WorldLife {
  constructor() {
    this.group = new THREE.Group();
    this.time = 0;
    this.petals = [];
    this.butterflies = [];
    this._buildPetals();
    this._buildButterflies();
  }

  _buildPetals() {
    const geometry = new THREE.CircleGeometry(0.075, 7);
    const material = new THREE.MeshToonMaterial({
      color: 0xf6a9c5, side: THREE.DoubleSide, transparent: true, opacity: 0.86,
    });
    for (let i = 0; i < 26; i++) {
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

  update(dt) {
    this.time += dt;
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
