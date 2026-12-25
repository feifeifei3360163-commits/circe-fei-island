import { villager } from './Doll.js';
import * as THREE from 'three';
import { toonify, cloneModel, normalizeModel } from '../core/toon.js';
import { getLang } from '../core/i18n.js';

const NPC_HEIGHT = 1.75; // adult villagers, clearly taller than the child hero

// A villager the player can talk to. Uses a real CC0 character model when provided,
// otherwise an articulated island animal. `data` carries the dialogue.
export class Npc {
  constructor(data, gltf = null) {
    this.data = data;
    this.name = data.name;
    this.lines = data.lines;

    this.group = new THREE.Group();
    this._t = data.position.x + data.position.z;

    if (gltf) this._initModel(gltf);
    else this._initIslandAvatar(data);

    this.group.position.set(data.position.x, 0, data.position.z);
    // Face roughly toward the island centre so villagers don't all look the same way.
    this.group.rotation.y = Math.atan2(-data.position.x, -data.position.z);
    this._initYaw = this.group.rotation.y;
    this._targetYaw = this._initYaw;
  }

  // Turn to face a world position (used when a conversation starts).
  faceTarget(pos) {
    this._targetYaw = Math.atan2(pos.x - this.group.position.x, pos.z - this.group.position.z);
  }

  // Return to the orientation held before the conversation.
  resetFacing() {
    this._targetYaw = this._initYaw;
  }

  _initIslandAvatar(data) {
    this.body = villager(this.group, data);
  }

  _initModel(gltf) {
    const model = cloneModel(gltf.scene);
    toonify(model, { outline: false });
    normalizeModel(model, { targetHeight: NPC_HEIGHT });
    this.group.add(model);

    const idle = (gltf.animations || []).find(
      (c) => c.name === 'Idle' || c.name.endsWith('|Idle') || /idle/i.test(c.name),
    );
    if (idle) {
      this.mixer = new THREE.AnimationMixer(model);
      this.mixer.clipAction(idle).play();
    }
  }

  update(dt) {
    this._t += dt;
    this.group.rotation.y = lerpAngle(this.group.rotation.y, this._targetYaw, 0.15);
    if (this.mixer) {
      this.mixer.update(dt);
    } else if (this.body) {
      this.body.position.y = 0.01 + Math.sin(this._t * 1.6) * 0.013;
    }
  }

  distanceTo(pos) {
    const dx = this.group.position.x - pos.x;
    const dz = this.group.position.z - pos.z;
    return Math.hypot(dx, dz);
  }

  // Resolve dialogue lines for the current language + state. `data.lines` is
  // `{ en, es }`, each an array or a function of a context object (e.g. { enemyAlive }).
  getLines(ctx = {}) {
    const byLang = this.data.lines;
    const set = byLang[getLang()] ?? byLang.en;
    return typeof set === 'function' ? set(ctx) : set;
  }
}

function lerpAngle(a, b, t) {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}
