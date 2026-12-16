import * as THREE from 'three';

// A small storybook stream, stepping stones and timber footbridge to give the
// island a readable garden landmark without external models or network assets.
export class RiverGarden {
  constructor() {
    this.group = new THREE.Group();
    const water = new THREE.MeshToonMaterial({ color: 0x69c4e2, transparent: true, opacity: 0.88 });
    const waterLight = new THREE.MeshToonMaterial({ color: 0xa7e8ef, transparent: true, opacity: 0.8 });
    const stone = new THREE.MeshToonMaterial({ color: 0xe7d4ad });
    const wood = new THREE.MeshToonMaterial({ color: 0x9a623c });
    const woodLight = new THREE.MeshToonMaterial({ color: 0xc58a50 });

    // Meandering stream on the western garden edge.
    const streamShape = new THREE.Shape();
    streamShape.moveTo(-18.8, -8.5);
    streamShape.bezierCurveTo(-16.3, -5.4, -18.1, -2.0, -15.7, 0.2);
    streamShape.bezierCurveTo(-13.8, 2.2, -15.6, 5.5, -13.1, 8.4);
    streamShape.lineTo(-10.8, 7.8);
    streamShape.bezierCurveTo(-13.0, 4.8, -11.2, 2.0, -13.4, -0.4);
    streamShape.bezierCurveTo(-15.4, -2.5, -13.4, -5.4, -16.5, -8.7);
    streamShape.closePath();
    const stream = new THREE.Mesh(new THREE.ShapeGeometry(streamShape, 24), water);
    stream.rotation.x = -Math.PI / 2;
    stream.position.y = 0.045;
    stream.receiveShadow = true;
    this.group.add(stream);

    // Pale ripples catch the light along the stream.
    for (let i = 0; i < 13; i++) {
      const ripple = new THREE.Mesh(new THREE.CircleGeometry(0.13 + (i % 3) * 0.05, 12), waterLight);
      ripple.rotation.x = -Math.PI / 2;
      ripple.position.set(-15.1 + Math.sin(i * 1.7) * 1.25, 0.06, -7.2 + i * 1.15);
      this.group.add(ripple);
    }

    // Waterfall sheet at the island's western rim, with a bright foam lip.
    const fall = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.7, 1, 1), waterLight);
    fall.position.set(-21.9, -1.72, 0.1);
    fall.rotation.y = Math.PI / 2;
    this.group.add(fall);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.12, 0.7), waterLight);
    lip.position.set(-20.8, 0.11, 0.1);
    this.group.add(lip);

    // Curved wooden bridge crossing the stream.
    const bridge = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.22, 1.35), woodLight);
    deck.position.y = 0.55; deck.rotation.y = -0.18; bridge.add(deck);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(2.05,0.09,8,24,Math.PI),wood);
    arch.position.y=0.38; arch.rotation.z=Math.PI; arch.scale.set(1,0.72,1);
    bridge.add(arch);
    for (let i = 0; i < 8; i++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.045, 1.38), wood);
      plank.position.set(-1.95 + i * 0.56, 0.68, 0);
      plank.rotation.y = -0.18;
      bridge.add(plank);
    }
    for (const side of [-1, 1]) {
      for (const x of [-2.05, 2.05]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.05, 8), wood);
        post.position.set(x, 0.9, side * 0.62);
        bridge.add(post);
      }
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 4.2, 8), woodLight);
      rail.rotation.z = Math.PI / 2;
      rail.position.set(0, 1.22, side * 0.62);
      bridge.add(rail);
    }
    bridge.position.set(-14.5, 0, 0.2);
    bridge.rotation.y = -0.18;
    this.group.add(bridge);

    // Soft stepping stones leading toward the bridge.
    for (let i = 0; i < 7; i++) {
      const pebble = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.12, 8), stone);
      pebble.position.set(-17.4 + (i % 2) * 0.42, 0.08, -4.4 + i * 1.38);
      pebble.rotation.y = i * 0.41;
      this.group.add(pebble);
    }

    // Flower clusters soften the riverbanks.
    const colors = [0xf5b4c9, 0xffdf91, 0xfff4e2, 0xbba4e7];
    for (let i = 0; i < 34; i++) {
      const x = -18.7 + (i % 5) * 0.72 + Math.sin(i * 2.3) * 0.35;
      const z = -8 + Math.floor(i / 5) * 2.25 + Math.cos(i * 1.4) * 0.3;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.28, 5), new THREE.MeshToonMaterial({ color: 0x6e9b57 }));
      stem.position.set(x, 0.14, z);
      this.group.add(stem);
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 7), new THREE.MeshToonMaterial({ color: colors[i % colors.length] }));
      bloom.position.set(x, 0.32, z);
      bloom.scale.set(1, 0.72, 1);
      this.group.add(bloom);
    }
    // Keep the stream and footbridge close to the village, as in the island reference.
    this.group.position.x = 3.5;
  }
}
