import { doll } from './Doll.js';
import * as THREE from 'three';
import { toonify, cloneModel, normalizeModel } from '../core/toon.js';
import { resolveMovement } from '../world/collision.js';

const SPEED = 3.5; // units/sec
const TURN_LERP = 0.2;
const MODEL_HEIGHT = 1.3; // shorter → reads as a child next to the adult villagers
// Rotate the model so its front matches the travel direction (+Z of the group).
const MODEL_YAW = 0;
const MAX_HP = 100;
const STRIKE_START = 0.15; // seconds into the swing where the hit lands
const STRIKE_END = 0.45;

export class Player {
  constructor(heroGltf = null) {
    this.group = new THREE.Group();
    this.radius = 0.27;
    this.moving = false;
    this._bob = 0;

    if (heroGltf) {
      this._initModel(heroGltf);
    } else {
      this._initIslandAvatar();
    }

    this.group.position.set(0, 0, 5);
    this._spawn = this.group.position.clone();
    this._faceYaw = null;

    // Combat state.
    this.health = MAX_HP;
    this.alive = true;
    this._oneShot = null; // 'attack' | 'hit' | 'death' while a one-shot plays
    this._attackTime = null;
    this._hitDone = true;
    this._lying = false;
  }

  get energy() {
    return this.health / MAX_HP;
  }

  // Face a world position while standing still (used during dialogue).
  faceTarget(pos) {
    this._faceYaw = Math.atan2(pos.x - this.group.position.x, pos.z - this.group.position.z);
  }
  clearFace() {
    this._faceYaw = null;
  }

  _initIslandAvatar() {
    this.avatar = doll(this.group);
    this.group.rotation.y = Math.PI;
  }

  _initModel(gltf) {
    const model = cloneModel(gltf.scene);
    toonify(model, { outline: false });
    normalizeModel(model, { targetHeight: MODEL_HEIGHT });
    model.rotation.y = MODEL_YAW;
    this.model = model;
    this._modelBaseY = model.position.y;
    this.group.add(model);

    if (gltf.animations && gltf.animations.length) {
      this.mixer = new THREE.AnimationMixer(model);
      this._actions = {
        idle: this._action(gltf.animations, ['Idle'], /idle|breath|stand/i),
        move: this._action(gltf.animations, ['Walk', 'Run'], /walk|run|jog/i),
        attack: this._action(gltf.animations, ['Punch', 'Dagger_Attack'], /punch|attack|slash|sword/i),
        hit: this._action(gltf.animations, ['RecieveHit', 'HitReact'], /hit|reciev|receiv|damage/i),
        death: this._action(gltf.animations, ['Death'], /death|die|dead/i),
      };
      this._active = null;
      this.mixer.addEventListener('finished', (e) => this._onFinished(e));
      this._play('idle');
    }
  }

  _playOnce(name) {
    if (this.avatar) {
      this._oneShot = name;
      this._elapsed = 0;
      return true;
    }
    const action = this._actions && this._actions[name];
    if (!action) return false;
    const prev = this._actions[this._active];
    action.reset();
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.fadeIn(0.1).play();
    if (prev && prev !== action) prev.fadeOut(0.1);
    this._active = null;
    this._oneShot = name;
    return true;
  }

  _onFinished(e) {
    if (this._oneShot && e.action === this._actions[this._oneShot]) {
      if (this._oneShot === 'death') {
        // Relax the pose and lay the body flat on the ground.
        this._lying = true;
        if (this._actions.death) this._actions.death.fadeOut(0.4);
        return;
      }
      this._oneShot = null;
      this._attackTime = null;
    }
  }

  // Prefer an exact clip name (or "Armature|Name"), else fall back to a regex.
  _action(clips, names, re) {
    let clip = null;
    for (const n of names) {
      clip = clips.find((c) => c.name === n || c.name.endsWith('|' + n));
      if (clip) break;
    }
    if (!clip) clip = clips.find((c) => re.test(c.name));
    return clip ? this.mixer.clipAction(clip) : null;
  }

  _play(name) {
    if (!this._actions) return;
    const next = this._actions[name] || this._actions.idle || this._actions.move;
    if (!next || this._active === name) return;
    const prev = this._actions[this._active];
    next.reset().fadeIn(0.2).play();
    if (prev && prev !== next) prev.fadeOut(0.2);
    this._active = name;
  }

  // Combat -----------------------------------------------------------------

  attack() {
    if (!this.alive || this._oneShot) return false;
    if (!this._playOnce('attack')) return false;
    this._attackTime = 0;
    this._hitDone = false;
    return true;
  }

  // True during the strike frames, until the hit is consumed for this swing.
  isStriking() {
    return (
      this._attackTime != null &&
      this._attackTime >= STRIKE_START &&
      this._attackTime <= STRIKE_END &&
      !this._hitDone
    );
  }
  consumeStrike() {
    this._hitDone = true;
  }

  takeDamage(n) {
    if (!this.alive) return;
    this.health = Math.max(0, this.health - n);
    if (this.health <= 0) {
      this.die();
      return;
    }
    this._playOnce('hit');
    this._attackTime = null;
    this._hitDone = true;
  }

  die() {
    if (!this.alive) return;
    this.alive = false;
    this._playOnce('death');
  }

  respawn() {
    this.health = MAX_HP;
    this.alive = true;
    this._oneShot = null;
    this._attackTime = null;
    this._hitDone = true;
    this._lying = false;
    if (this.model) {
      this.model.rotation.x = 0;
      this.model.position.y = this._modelBaseY;
    }
    this.group.position.copy(this._spawn);
    this.group.rotation.y = Math.PI; // face into the island
    this._faceYaw = null;
    if (this._actions) {
      ['attack', 'hit', 'death'].forEach((k) => this._actions[k] && this._actions[k].stop());
      this._active = null;
      this._play('idle');
    }
  }

  // worldMove: THREE.Vector3 on the XZ plane (camera-relative), length 0..1
  update(dt, worldMove, world) {
    const mag = worldMove.length();

    // Dead / hit-react stagger fully block movement.
    if (!this.alive || this._oneShot === 'hit' || this._oneShot === 'death') {
      this.moving = false;
      this._animate(dt);
      return;
    }

    // Mid-attack: walking cancels the swing and returns to normal movement.
    if (this._oneShot === 'attack') {
      if (mag > 0.01 && !this.avatar) {
        if (this._actions.attack) this._actions.attack.fadeOut(0.1);
        this._oneShot = null;
        this._attackTime = null;
        this._hitDone = true;
      } else {
        this.moving = false;
        this._animate(dt);
        return;
      }
    }

    this.moving = mag > 0.01;

    if (this.moving) {
      const dir = worldMove.clone().normalize();
      const desired = this.group.position.clone().addScaledVector(dir, SPEED * mag * dt);
      const resolved = resolveMovement(
        this.group.position,
        desired,
        this.radius,
        world.colliders,
        world.boundaryRadius,
      );
      this.group.position.copy(resolved);

      const targetYaw = Math.atan2(dir.x, dir.z);
      this.group.rotation.y = lerpAngle(this.group.rotation.y, targetYaw, TURN_LERP);
    } else if (this._faceYaw != null) {
      this.group.rotation.y = lerpAngle(this.group.rotation.y, this._faceYaw, TURN_LERP);
    }

    this._animate(dt);
  }

  _animate(dt) {
    if (this.mixer) {
      if (this._attackTime != null) this._attackTime += dt;
      if (!this._oneShot) this._play(this.moving ? 'move' : 'idle');
      this.mixer.update(dt);
      if (this._lying && this.model) {
        // Tip flat and lift slightly so the body rests on top of the ground.
        this.model.rotation.x = lerpAngle(this.model.rotation.x, -Math.PI / 2, 0.12);
        this.model.position.y += (this._modelBaseY + 0.18 - this.model.position.y) * 0.12;
      }
      return;
    }
    this._bob += dt;
    if (this._attackTime != null) this._attackTime += dt;
    if (this._oneShot && this.alive) {
      this._elapsed += dt;
      if (this._elapsed >= (this._oneShot === 'hit' ? 0.24 : 0.52)) {
        this._oneShot = null;
        this._attackTime = null;
      }
    }
    this.avatar.animate(
      this._bob,
      this.moving,
      this._attackTime == null ? null : this._attackTime / 0.52,
      this._oneShot === 'hit',
      !this.alive,
    );
  }

  get position() {
    return this.group.position;
  }
}

function lerpAngle(a, b, t) {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}
