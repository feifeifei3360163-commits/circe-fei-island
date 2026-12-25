// Unified input layer. Game code reads only `state`; the physical device
// (keyboard, gamepad, on-screen touch) is abstracted away.
export class Input {
  constructor() {
    this.state = { moveX: 0, moveY: 0, interactPressed: false, interactJustPressed: false };
    this._prevInteract = false;

    this._keys = new Set();
    this._keyMove = { x: 0, y: 0 };
    this._keyInteract = false;

    this._touchMove = { x: 0, y: 0 };
    this._touchInteract = false;

    this._bindKeyboard();
    window.addEventListener('blur', () => this.reset());
  }

  reset() {
    this._keys.clear();
    this._touchMove = { x: 0, y: 0 };
    this._keyMove = { x: 0, y: 0 };
    this._keyInteract = this._touchInteract = this._prevInteract = this._tap = false;
  }

  tap() {
    this._tap = true;
  }

  isTouchDevice() {
    return (
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0
    );
  }

  _bindKeyboard() {
    const move = () => {
      let x = 0;
      let y = 0;
      if (this._keys.has('KeyW') || this._keys.has('ArrowUp')) y -= 1;
      if (this._keys.has('KeyS') || this._keys.has('ArrowDown')) y += 1;
      if (this._keys.has('KeyA') || this._keys.has('ArrowLeft')) x -= 1;
      if (this._keys.has('KeyD') || this._keys.has('ArrowRight')) x += 1;
      this._keyMove = { x, y };
    };
    window.addEventListener('keydown', (e) => {
      if (e.target.closest?.('dialog, button')) return;
      if (!e.repeat && ['KeyE', 'Space', 'Enter'].includes(e.code)) this.tap();
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      this._keys.add(e.code);
      if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter') this._keyInteract = true;
      move();
    });
    window.addEventListener('keyup', (e) => {
      this._keys.delete(e.code);
      if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter') this._keyInteract = false;
      move();
    });
  }

  // Called by TouchControls.
  setTouchMove(x, y) {
    this._touchMove = { x, y };
  }
  setTouchInteract(pressed) {
    this._touchInteract = pressed;
  }

  _pollGamepad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad) continue;
      const ax = pad.axes[0] || 0;
      const ay = pad.axes[1] || 0;
      const dead = 0.15;
      const gx = Math.abs(ax) > dead ? ax : 0;
      const gy = Math.abs(ay) > dead ? ay : 0;
      const gInteract = pad.buttons[0] && pad.buttons[0].pressed;
      return { x: gx, y: gy, interact: gInteract };
    }
    return null;
  }

  update() {
    let x = this._keyMove.x + this._touchMove.x;
    let y = this._keyMove.y + this._touchMove.y;
    let interact = this._keyInteract || this._touchInteract;

    const gp = this._pollGamepad();
    if (gp) {
      x += gp.x;
      y += gp.y;
      interact = interact || gp.interact;
    }

    // Clamp magnitude to 1 so combined sources never exceed full speed.
    const mag = Math.hypot(x, y);
    if (mag > 1) {
      x /= mag;
      y /= mag;
    }

    this.state.moveX = x;
    this.state.moveY = y;
    this.state.interactPressed = interact;
    this.state.interactJustPressed = this._tap || (interact && !this._prevInteract);
    this._tap = false;
    this._prevInteract = interact;
  }
}
