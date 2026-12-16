import * as THREE from 'three';
import { toonMaterial, addOutline, toonify, cloneModel, normalizeModel } from '../core/toon.js';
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
    this.radius = 0.5;
    this.moving = false;
    this._bob = 0;

    if (heroGltf) {
      this._initModel(heroGltf);
    } else {
      this._initPlaceholder();
    }

    this.group.position.set(0, 0, 8);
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

  _initPlaceholder() {
    const skin = toonMaterial(0xffd5b6);
    const dress = toonMaterial(0x9bb8df);
    const dark = toonMaterial(0x644b40);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.34,0.55,5,10),dress);
    body.position.y=0.68; body.castShadow=true; this.body=body;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.31,16,12),skin);
    head.position.y=1.32; head.castShadow=true;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.33,14,10),dark);
    hair.position.set(0,1.48,-0.045); hair.scale.set(1.02,0.85,1.05);
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.25,12,9),dark);
    backHair.position.set(0,1.25,-0.18); backHair.scale.set(0.9,1.05,0.75);
    const hat = new THREE.Group();
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.53,0.58,0.09,18),toonMaterial(0xe9c98b));
    brim.position.y=1.67;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.34,0.3,14),toonMaterial(0xf2dba7));
    crown.position.y=1.83;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.345,0.345,0.055,14),toonMaterial(0xb9785b));
    band.position.y=1.7; hat.add(brim,crown,band);
    const legs=[];
    for(const x of [-0.14,0.14]){
      const leg=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.085,0.34,8),skin);
      leg.position.set(x,0.19,0); this.group.add(leg); legs.push(leg);
      const shoe=new THREE.Mesh(new THREE.SphereGeometry(0.12,9,7),dark);
      shoe.position.set(x,0.06,0.05); shoe.scale.set(1,0.55,1.35); this.group.add(shoe);
    }
    this.group.add(body,head,hair,backHair,hat);
    this.body=body; this.legs=legs;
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
      if (mag > 0.01) {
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
        world.boundaryRadius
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
    // Placeholder bob when no skinned model is loaded.
    if (this.moving) {
      this._bob += dt * 12;
      this.body.position.y = 0.8 + Math.abs(Math.sin(this._bob)) * 0.08;
    } else {
      this._bob = 0;
      this.body.position.y = 0.8 + Math.sin(performance.now() * 0.002) * 0.02;
    }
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
