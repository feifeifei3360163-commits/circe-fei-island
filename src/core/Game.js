import { CanvasRenderer } from './CanvasRenderer.js';
import { updatePin } from '../ui/Map.js';
import * as THREE from 'three';
import { Input } from './Input.js';
import { Island, elevation } from '../world/Island.js';
import { Village, HOMES } from '../world/Village.js';
import { bounds } from '../world/Kit.js';
import { Campfire } from '../world/Campfire.js';
import { Farm } from '../world/Farm.js';
import { WorldLife } from '../world/WorldLife.js';
import { Player } from '../entities/Player.js';
import { Npc } from '../entities/Npc.js';
import { Enemy } from '../entities/Enemy.js';
import { Dialogue } from '../ui/Dialogue.js';
import { Hud } from '../ui/Hud.js';
import { CollisionDebug } from './CollisionDebug.js';
import { TouchControls } from '../ui/TouchControls.js';
import { NPCS } from '../data/npcs.js';
import { RiverGarden } from '../world/RiverGarden.js';
import { StorybookGarden } from '../world/StorybookGarden.js';

const INTERACT_RANGE = 1.86;
const CAMERA_OFFSET = new THREE.Vector3(0, 4.35, 8.7);
const CAMERA_LERP = 0.08;
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 1.84;
const ZOOM_STEP = 0.12;
const ZOOM_LERP = 0.15;
const ORBIT_SENS = 0.005; // radians per pixel of horizontal drag
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const PLAYER_DMG = 30;
const MELEE_RANGE = 2.2;

export class Game {
  constructor(canvas, models = {}) {
    this.canvas = canvas;
    this.models = models;
    this.canvas.tabIndex = 0;
    this.canvas.addEventListener('pointerdown', () => {
      this.canvas.focus({ preventScroll: true });
    });

    const context = canvas.getContext('webgl2', { antialias: true, alpha: false });
    this.renderer = context
      ? new THREE.WebGLRenderer({ canvas, context, antialias: true })
      : new CanvasRenderer(canvas, this);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.autoUpdate = false;
    this._shadowTimer = 0;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xa3d9f3);
    this.scene.fog = new THREE.Fog(0xd5edf6, 68, 145);

    this.camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 200);

    this.clock = new THREE.Clock();
    this.input = new Input();
    this.dialogue = new Dialogue();
    this.hud = new Hud();
    this.paused = false; // true while a journal or map is open
    this._deathShown = false;
    this._deathCinematic = false;
    this._deathAngle = 0;

    // Adaptive quality tracking.
    this._pixelRatio = Math.min(window.devicePixelRatio, 1.6);
    this._fpsAccum = 0;
    this._fpsFrames = 0;
    this._downscaled = false;

    // Camera zoom (mouse wheel + optional pinch).
    this._zoom = 1;
    this._zoomTarget = 1;
    this._pointers = new Map();
    this._pinchDist = 0;

    // Camera orbit (right-button horizontal drag).
    this._camYaw = 0;
    this._orbiting = false;
    this._orbitLastX = 0;

    // Dialogue camera + facing.
    this._talkingNpc = null;
    this._dialoguePrevOpen = false;
    this._camSide = 1;
    this._lookTarget = new THREE.Vector3();

    this._buildWorld();
    this._spawnNpcs();

    if (this.input.isTouchDevice()) {
      this.touch = new TouchControls(this.input);
      this.touch.mount();
    }

    this.app = document.getElementById('app');
    this.pin = document.getElementById('pin');
    this.app.classList.toggle('touch', !!this.touch);
    for (const id of ['dialogue', 'prompt'])
      document.getElementById(id).onclick = () => {
        this.input.tap();
        this.canvas.focus({ preventScroll: true });
      };
    document.getElementById('attack').onpointerdown = (e) => {
      e.preventDefault();
      this.strike();
    };
    this._bindZoom();
    this._onResize();
    window.addEventListener('resize', () => this._onResize());
  }

  _bindZoom() {
    this.canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this._zoomTarget = clamp(this._zoomTarget + Math.sign(e.deltaY) * ZOOM_STEP, ZOOM_MIN, ZOOM_MAX);
      },
      { passive: false },
    );

    // Optional two-finger pinch on touch devices.
    const dist = () => {
      const [a, b] = [...this._pointers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      this._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this._pointers.size === 2) this._pinchDist = dist();
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!this._pointers.has(e.pointerId)) return;
      if (this._pointers.size === 1)
        this._camYaw -= (e.clientX - this._pointers.get(e.pointerId).x) * ORBIT_SENS;
      this._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this._pointers.size === 2) {
        const d = dist();
        const delta = d - this._pinchDist;
        // Fingers apart (delta > 0) → zoom in (smaller multiplier).
        this._zoomTarget = clamp(this._zoomTarget - delta * 0.01, ZOOM_MIN, ZOOM_MAX);
        this._pinchDist = d;
      }
    });
    const drop = (e) => this._pointers.delete(e.pointerId);
    this.canvas.addEventListener('pointerup', drop);
    this.canvas.addEventListener('pointercancel', drop);

    // Right-button drag → horizontal camera orbit; suppress the context menu.
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      if (e.button === 0) {
        if (this.paused) return;
        if (!this.player.alive) {
          // During the death cinematic, a click brings up the overlay.
          if (this._deathCinematic && !this._deathShown) this._showDeathOverlay();
          return;
        }
        // Left click → melee attack (not during dialogue).
        this.strike();
        return;
      }
      if (e.button !== 2) return;
      this._orbiting = true;
      this._orbitLastX = e.clientX;
      this.canvas.setPointerCapture(e.pointerId);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!this._orbiting) return;
      this._camYaw -= (e.clientX - this._orbitLastX) * ORBIT_SENS;
      this._orbitLastX = e.clientX;
    });
    const endOrbit = () => {
      this._orbiting = false;
    };
    this.canvas.addEventListener('pointerup', endOrbit);
    this.canvas.addEventListener('pointercancel', endOrbit);
  }

  _bindKeys() {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyF' && !e.repeat) this.strike();
      if (e.code === 'Escape' && !this.paused) this.dialogue.close();
      if (e.shiftKey && e.code === 'KeyC') this.collisionDebug.toggle();
    });
  }

  strike() {
    if (this.paused || this.dialogue.isOpen || !this.player.alive) return;
    const p = this.player.position,
      e = this.enemy.position;
    if (this.enemy.alive && e.distanceTo(p) < 3.2)
      this.player.group.rotation.y = Math.atan2(e.x - p.x, e.z - p.z);
    this.player.attack();
  }

  travel(x, z, index) {
    if (index === 3) this.enemy.reset();
    this._zoom = this._zoomTarget = 1;
    this._camYaw = index === 3 ? 0.58 : index === 1 ? -0.32 : 0;
    this.player.clearFace();
    this.player.group.rotation.y = Math.PI;
    this._shadowTimer = 0;
    this.player.position.set(x, elevation(x, z), z);
    this._updateCamera(true);
    this.refreshUI();
  }

  refreshUI() {
    const p = this.player.position;
    updatePin(this.pin, p);
    this.app.classList.toggle(
      'roaming',
      Math.hypot(p.x, p.z - 5) > 0.72 || Math.abs(this._camYaw) > 0.097 || Math.abs(this._zoom - 1) > 0.18,
    );
    document.querySelector('.farm-hud').classList.toggle('hidden', !this.farm.nearest(p, 4.9));
    const inArena = p.z < -11.9 && Math.abs(p.x - 1) < 6;
    document.getElementById('hud').classList.toggle('hidden', !inArena && this.player.health === 100);
    const label = document.getElementById('foe-health');
    const status = inArena ? (this.enemy.alive ? '守卫 ' + this.enemy.health : '挑战成功') : '';
    if (label.textContent !== status) label.textContent = status;
    this.hud.setEnergy(this.player.energy);
  }

  _buildWorld() {
    this.island = new Island(this.models);
    this.village = new Village(this.models);
    this.campfire = new Campfire(-12.5, 10.5);
    this.farm = new Farm();
    this.worldLife = new WorldLife();
    this.riverGarden = new RiverGarden();
    this.storybookGarden = new StorybookGarden();
    this.scene.add(
      this.island.group,
      this.village.group,
      this.campfire.group,
      this.campfire.light,
      this.farm.group,
      this.worldLife.group,
      this.riverGarden.group,
      this.storybookGarden.group,
    );
    this.island.addLighting(this.scene);

    this.colliders = [
      ...this.island.colliders,
      ...this.village.colliders,
      ...this.riverGarden.colliders,
      ...this.farm.colliders,
      ...this.storybookGarden.colliders,
      this.campfire.collider,
    ];
    this.boundaryRadius = this.island.boundaryRadius;

    // Test only blocking trunks, canopies, and walls for camera occlusion.
    this._occluders = [...this.village.occluders, ...this.storybookGarden.occluders];
    this._ray = new THREE.Ray();

    this.player = new Player(this.models.hero || null);
    this.scene.add(this.player.group);

    // world handle passed to the player for collision.
    this.world = { colliders: this.colliders, boundaryRadius: this.boundaryRadius };

    // Enemy behind the village; its collider blocks the player (updated each frame).
    this.enemy = new Enemy(this.models.enemy || null, this.world, 1, -16);
    this.scene.add(this.enemy.group);
    this.colliders.push(this.enemy.collider);

    // Debug: Shift+C toggles collider wireframes (see _bindKeys).
    this.collisionDebug = new CollisionDebug(this.colliders, this.boundaryRadius, this.player);
    this.scene.add(this.collisionDebug.group);
    this._bindKeys();

    this._updateCamera(true);
  }

  _spawnNpcs() {
    this.npcs = NPCS.map((data) => {
      const npc = new Npc(data, this.models[data.model] || null);
      this.scene.add(npc.group);
      this.colliders.push(bounds(data.position.x, data.position.z, 0.51, 0.51, 1.5));
      return npc;
    });
    this._activeNpc = null;
  }

  // Convert stick input into a camera-relative world direction on the XZ plane.
  _cameraRelativeMove() {
    const { moveX, moveY } = this.input.state;
    if (Math.abs(moveX) < 0.001 && Math.abs(moveY) < 0.001) return new THREE.Vector3();

    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    // moveY up (negative) => forward
    const move = new THREE.Vector3();
    move.addScaledVector(forward, -moveY);
    move.addScaledVector(right, moveX);
    if (move.length() > 1) move.normalize();
    return move;
  }

  _updateInteraction() {
    // Nearest NPC in range.
    let nearest = null;
    let best = INTERACT_RANGE;
    for (const npc of this.npcs) {
      const d = npc.distanceTo(this.player.position);
      if (d < best) {
        best = d;
        nearest = npc;
      }
    }
    this._activeNpc = nearest;

    const nearbyPlot = this.farm.nearest(this.player.position);
    const promptText = document.getElementById('prompt-text');

    const p = this.player.position;
    const home = HOMES.find((h) => Math.abs(h.x - p.x) < 1.29 && p.z >= h.z && p.z < h.z + 2.25);
    if (this.dialogue.isOpen) {
      if (this.input.state.interactJustPressed) this.dialogue.advance();
    } else if (home) {
      this.dialogue.showPrompt();
      promptText.textContent = '进入 · ' + home.name;
      if (this.input.state.interactJustPressed) this.portfolio.open(home.key);
    } else if (nearest) {
      this.dialogue.showPrompt();
      if (promptText) promptText.textContent = '与 ' + nearest.name.split(' · ').pop() + ' 交谈';
      if (this.input.state.interactJustPressed) {
        this.dialogue.open(nearest, nearest.getLines({ enemyAlive: this.enemy.alive }));
      }
    } else if (nearbyPlot) {
      this.dialogue.showPrompt();
      if (promptText) promptText.textContent = this.farm.promptFor(nearbyPlot);
      if (this.input.state.interactJustPressed) this.farm.interact(this.player.position);
    } else {
      this.dialogue.hidePrompt();
    }

    // Detect conversation start/end edges and drive facing.
    const open = this.dialogue.isOpen;
    if (open && !this._dialoguePrevOpen) {
      this._talkingNpc = nearest || this._activeNpc;
      if (this._talkingNpc) {
        this._talkingNpc.faceTarget(this.player.position);
        this.player.faceTarget(this._talkingNpc.group.position);

        // Prefer the side the camera is already on (least rotation)...
        const axis = this._talkingNpc.group.position.clone().sub(this.player.position);
        axis.y = 0;
        axis.normalize();
        const side0 = new THREE.Vector3().crossVectors(Y_AXIS, axis);
        const rel = this.camera.position.clone().sub(this.player.position);
        const preferred = side0.dot(rel) >= 0 ? 1 : -1;

        // ...but switch to the other side if it has a clearer line of sight.
        const fp = this._dialogueFraming(preferred);
        const fo = this._dialogueFraming(-preferred);
        const clearPref = this._clearance(fp.mid, fp.camPos);
        const clearOther = this._clearance(fo.mid, fo.camPos);
        this._camSide = Number.isFinite(clearPref) && clearOther > clearPref ? -preferred : preferred;
      }
    } else if (!open && this._dialoguePrevOpen) {
      if (this._talkingNpc) this._talkingNpc.resetFacing();
      this.player.clearFace();
      this._talkingNpc = null;
    }
    this._dialoguePrevOpen = open;
  }

  // Two-shot framing for the given side: { mid (look point), camPos }.
  _dialogueFraming(side) {
    const a = this.player.position;
    const b = this._talkingNpc.group.position;
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.y += 1.2;
    const axis = b.clone().sub(a);
    axis.y = 0;
    const d = Math.max(1.5, axis.length());
    axis.normalize();
    const sideV = new THREE.Vector3().crossVectors(Y_AXIS, axis).multiplyScalar(side);
    const camPos = mid
      .clone()
      .addScaledVector(sideV, d * 0.7 + 2.2)
      .addScaledVector(axis, -0.4);
    camPos.y += 1.6;
    return { mid, camPos };
  }

  // Distance from `mid` to the first occluder along the ray to `camPos`, or Infinity.
  _clearance(mid, camPos) {
    const dir = camPos.clone().sub(mid);
    const dist = dir.length();
    dir.normalize();
    this._ray.set(mid, dir);
    const point = new THREE.Vector3();
    let nearest = Infinity;
    for (const { col } of this._occluders) {
      if (this._ray.intersectBox(col, point) && point.distanceTo(mid) < dist)
        nearest = Math.min(nearest, point.distanceTo(mid));
    }
    return nearest;
  }

  _updateCamera(snap = false) {
    // Ease the zoom multiplier, then scale the base offset by it.
    this._zoom += (this._zoomTarget - this._zoom) * ZOOM_LERP;

    const head = this.player.position.clone();
    head.y += 1;

    let camTarget;
    let lookAt;
    let lerpRate = this.renderer.software ? 0.76 : CAMERA_LERP;

    if (this._deathCinematic) {
      // Slowly orbit the fallen player, looking at the body.
      this._deathAngle += 0.006;
      const r = 6;
      camTarget = new THREE.Vector3(
        this.player.position.x + Math.sin(this._deathAngle) * r,
        this.player.position.y + 3,
        this.player.position.z + Math.cos(this._deathAngle) * r,
      );
      lookAt = this.player.position.clone();
      lookAt.y += 0.5;
      lerpRate = 0.08;
    } else if (this.dialogue.isOpen && this._talkingNpc) {
      // Cinematic two-shot; if an occluder is between the pair and the camera, pull in.
      const { mid, camPos } = this._dialogueFraming(this._camSide);
      const clear = this._clearance(mid, camPos);
      if (Number.isFinite(clear)) {
        const dir = camPos.clone().sub(mid).normalize();
        camTarget = mid.clone().addScaledVector(dir, Math.max(2.0, clear - 0.4));
      } else {
        camTarget = camPos;
      }
      lookAt = mid;
      lerpRate = this.renderer.software ? 0.68 : 0.1;
    } else {
      // A steeper view keeps the nearest seedlings and the opponent above the hat.
      const { x, z } = this.player.position;
      const combat =
        THREE.MathUtils.smoothstep(-z, 11, 12.9) * (1 - THREE.MathUtils.smoothstep(Math.abs(x - 1), 5, 7));
      const crops = 1 - THREE.MathUtils.smoothstep(Math.hypot(x - 13.65, z + 1), 4.1, 7);
      const closeView = Math.max(combat, crops);
      const offset = CAMERA_OFFSET.clone()
        .lerp(new THREE.Vector3(0, 9.25, 5.78), closeView)
        .applyAxisAngle(Y_AXIS, this._camYaw)
        .multiplyScalar(this._zoom);
      const desired = this.player.position.clone().add(offset);

      camTarget = desired;
      // Keep the hero in the lower third so roofs and the distant canopy stay in frame.
      const aim = new THREE.Vector3(-0.44, 0, -6.3 + closeView * 4.34)
        .multiplyScalar(this._zoom)
        .applyAxisAngle(Y_AXIS, this._camYaw);
      lookAt = this.player.position.clone().add(aim);
      lookAt.y += 0.15 + closeView * 0.62;
      const shift = new THREE.Vector3(-0.44, 0, 0)
        .multiplyScalar(this._zoom)
        .applyAxisAngle(Y_AXIS, this._camYaw);
      camTarget.add(shift);
    }
    this.camera.position.lerp(camTarget, snap ? 1 : lerpRate);
    this._lookTarget.lerp(lookAt, snap ? 1 : lerpRate);
    this.camera.lookAt(this._lookTarget);
    this.island.sky.position.copy(this.camera.position);
    const dir = this.camera.position.clone().sub(head);
    const distance = dir.length();
    this._ray.set(head, dir.normalize());
    const hit = new THREE.Vector3();
    for (const { node, col } of this._occluders) {
      node.visible = !(
        col.containsPoint(this.camera.position) ||
        (this._ray.intersectBox(col, hit) && hit.distanceTo(head) < distance)
      );
    }
  }

  _adaptiveQuality(dt) {
    this._fpsAccum += dt;
    this._fpsFrames += 1;
    if (this._fpsAccum >= 1) {
      const fps = this._fpsFrames / this._fpsAccum;
      if (!this._downscaled && fps < 40 && this._pixelRatio > 1) {
        this._pixelRatio = Math.max(1, this._pixelRatio - 0.5);
        this.renderer.setPixelRatio(this._pixelRatio);
        this._downscaled = true;
      }
      this._fpsAccum = 0;
      this._fpsFrames = 0;
    }
  }

  _onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.fov = 35 + Math.max(0, 1.76 - this.camera.aspect) * 12.5;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  start() {
    this.renderer.setAnimationLoop(() => this._frame());
  }

  _frame() {
    const elapsed = Math.min(this.clock.getDelta(), this.renderer.software ? 0.2 : 0.05);
    const steps = Math.max(1, Math.ceil(elapsed / 0.05));
    const dt = elapsed / steps;
    this.input.update();

    if (this.paused || this._deathShown) return;
    if (this.player.alive) this._updateInteraction();
    if (this.paused) return;

    // Dialogue locks walking and turns both characters toward each other.
    const move = this.paused || this.dialogue.isOpen ? new THREE.Vector3() : this._cameraRelativeMove();
    for (let step = 0; step < steps; step++) {
      this.player.update(dt, move, this.world);

      const pos = this.player.position;
      pos.y = elevation(pos.x, pos.z);
      this.riverGarden.update(dt);
      for (const npc of this.npcs) npc.update(dt);
      this.campfire.update(dt);
      this.farm.update(dt);
      this.worldLife.update(dt);
      if (!this.dialogue.isOpen) this.enemy.update(dt, this.player);
      if (this.player.alive && pos.distanceTo(this.campfire.group.position) < 2.65) {
        this.player.health = 100;
      }

      if (!this.paused) {
        this._resolveCombat();
        this._handleDeath();
      }
    }
    this.refreshUI();
    this.collisionDebug.update();

    this._updateCamera();
    this._adaptiveQuality(dt);

    // Stationary roofs and foliage only need fresh shadows after the view changes.
    this._shadowTimer -= elapsed;
    if (this._shadowTimer <= 0) {
      this.renderer.shadowMap.needsUpdate = true;
      this._shadowTimer = this.player.moving || this._orbiting || this.player._oneShot ? 0.048 : 0.24;
    }
    this.renderer.render(this.scene, this.camera);
  }

  // Apply the player's melee hit to the enemy once per swing, if it's in front + range.
  _resolveCombat() {
    if (!this.enemy.alive || !this.player.isStriking()) return;
    const to = new THREE.Vector3(
      this.enemy.position.x - this.player.position.x,
      0,
      this.enemy.position.z - this.player.position.z,
    );
    const dist = to.length();
    if (dist > MELEE_RANGE) return;
    to.normalize();
    const forward = new THREE.Vector3(
      Math.sin(this.player.group.rotation.y),
      0,
      Math.cos(this.player.group.rotation.y),
    );
    if (forward.dot(to) < 0.3) return; // enemy not in front
    this.enemy.takeDamage(PLAYER_DMG);
    this.player.consumeStrike();
  }

  _handleDeath() {
    // On death, enter the cinematic (camera orbits the body) — no overlay yet.
    if (!this.player.alive && !this._deathCinematic && !this._deathShown) {
      this._deathCinematic = true;
      this.dialogue.hidePrompt();
      setTimeout(() => this._showDeathOverlay(), 1050);
      const dx = this.camera.position.x - this.player.position.x;
      const dz = this.camera.position.z - this.player.position.z;
      this._deathAngle = Math.atan2(dx, dz);
    }
  }

  _showDeathOverlay() {
    if (this.player.alive || this._deathShown) return;
    this._deathShown = true;
    this.hud.showDeath(() => {
      this.player.respawn();
      this.enemy.reset();
      this._deathShown = false;
      this._deathCinematic = false;
      this.input.reset();
      this.travel(0, 5, 0);
      this.canvas.focus({ preventScroll: true });
    });
  }
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}
